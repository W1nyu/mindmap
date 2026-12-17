"use client";

import { useMemo, useState } from "react";
import { moduleQuadrant, type Quadrant } from "@/components/quadrant-mark";
import type { ModuleResults } from "@/lib/integration";
import { profileGroups, profileLinks, type ProfileGroup, type ProfileLink, type ProfileRow } from "@/lib/profile-map";

/** 지도 크기(viewBox 단위). 첫 화면의 마음 지도처럼 가운데가 나, 네 사분면이 네 검사입니다. */
const W = 600;
const H = 540;
const C = { x: W / 2, y: H / 2 };
const R_IN = 40;
const R_OUT = 160;
const LABEL_R = R_OUT + 14;
/** 사분면 가장자리의 여백(라디안) */
const EDGE = 0.07;

/** 각도 0이 위, 시계 방향. */
const polar = (r: number, angle: number): [number, number] => [C.x + r * Math.sin(angle), C.y - r * Math.cos(angle)];
const f = (n: number) => n.toFixed(1);
const quadrantStart: Record<Quadrant, number> = { tr: 0, br: Math.PI / 2, bl: Math.PI, tl: Math.PI * 1.5 };

/** 안쪽 반지름 r0에서 바깥 반지름 r1까지, 각도 a0→a1의 부채꼴 띠 */
function sector(r0: number, r1: number, a0: number, a1: number) {
  const [x0, y0] = polar(r0, a0);
  const [x1, y1] = polar(r1, a0);
  const [x2, y2] = polar(r1, a1);
  const [x3, y3] = polar(r0, a1);
  return `M${f(x0)},${f(y0)} L${f(x1)},${f(y1)} A${r1},${r1} 0 0 1 ${f(x2)},${f(y2)} L${f(x3)},${f(y3)} A${r0},${r0} 0 0 0 ${f(x0)},${f(y0)} Z`;
}

interface Slice {
  row: ProfileRow | null;
  group: ProfileGroup;
  a0: number;
  a1: number;
  mid: number;
}

/** 검사마다 사분면 하나(90°)를 주고, 그 안에서 지표가 같은 각도를 나눠 가집니다. 검사 전인 지표도 자리를 잡아 둡니다. */
function layout(groups: readonly ProfileGroup[]): Slice[] {
  return groups.flatMap((group) => {
    const start = quadrantStart[moduleQuadrant[group.module]] + EDGE;
    const unit = (Math.PI / 2 - EDGE * 2) / group.slots;
    return Array.from({ length: group.slots }, (_, index) => {
      const a0 = start + unit * index + unit * 0.05;
      const a1 = start + unit * (index + 1) - unit * 0.05;
      return { row: group.rows[index] ?? null, group, a0, a1, mid: (a0 + a1) / 2 };
    });
  });
}

/** 이름표 사이의 최소 세로 간격(viewBox 단위) */
const GAP = 24;

interface Label { x: number; y: number; anchor: "start" | "end" }

/**
 * 지표 이름표 자리. 왼쪽 사분면은 오른쪽 끝을, 오른쪽 사분면은 왼쪽 끝을 부채꼴 끝에 맞춥니다.
 * 세로축 가까이에서는 이름표가 겹치기 쉬워, 가로축에서 먼 쪽으로 밀어 GAP만큼 띄웁니다.
 */
function placeLabels(slices: readonly Slice[]) {
  const labels = slices.flatMap((slice) => {
    if (!slice.row) return [];
    const [x, y] = polar(LABEL_R, slice.mid);
    return [{ id: slice.row.id, x, y, anchor: Math.sin(slice.mid) < 0 ? "end" : "start" } as Label & { id: string }];
  });
  for (const anchor of ["start", "end"] as const) {
    for (const up of [true, false]) {
      const side = labels.filter((label) => label.anchor === anchor && label.y < C.y === up).sort((a, b) => (up ? b.y - a.y : a.y - b.y));
      side.forEach((label, index) => {
        const previous = side[index - 1];
        if (!previous) return;
        label.y = up ? Math.min(label.y, previous.y - GAP) : Math.max(label.y, previous.y + GAP);
      });
    }
  }
  return new Map<string, Label>(labels.map(({ id, ...label }) => [id, label]));
}

const corner: Record<Quadrant, { x: number; y: number; anchor: "start" | "end" }> = {
  tl: { x: 0, y: 22, anchor: "start" },
  tr: { x: W, y: 22, anchor: "end" },
  bl: { x: 0, y: H - 30, anchor: "start" },
  br: { x: W, y: H - 30, anchor: "end" },
};

/**
 * 전체 결과의 마음 지도. 지표 하나가 부채꼴 하나이고, 바깥으로 길수록 점수가 높아요(0–100).
 * 가운데를 지나는 선은 서로 다른 검사에서 함께 두드러진 지표의 연결이에요(실선 자원, 점선 살펴볼 흐름).
 */
export function ProfileMap({ results }: { results: ModuleResults }) {
  const groups = useMemo(() => profileGroups(results), [results]);
  const links = useMemo(() => profileLinks(results, groups), [results, groups]);
  const slices = useMemo(() => layout(groups), [groups]);
  const labels = useMemo(() => placeLabels(slices), [slices]);
  const [hover, setHover] = useState<{ row?: string; link?: number }>({});
  const [pinned, setPinned] = useState("");
  const activeRow = hover.row ?? (hover.link === undefined ? pinned || undefined : undefined);
  const midOf = new Map(slices.flatMap((slice) => (slice.row ? [[slice.row.id, slice.mid] as const] : [])));

  const linkOn = (link: ProfileLink, index: number) => (hover.link !== undefined ? hover.link === index : activeRow ? link.from === activeRow || link.to === activeRow : true);
  const focused = activeRow !== undefined || hover.link !== undefined;
  const related = new Set(links.flatMap((link, index) => (focused && linkOn(link, index) ? [link.from, link.to] : [])));
  const rowOn = (id: string) => !focused || id === activeRow || related.has(id);
  const done = groups.flatMap((group) => group.rows);
  const selected = done.find((row) => row.id === activeRow);
  const doneCount = groups.filter((group) => group.done).length;
  const toggle = (id: string) => setPinned((current) => (current === id ? "" : id));

  return <div className="profile-wheel">
    <figure style={{ margin: 0 }}>
      <svg className="pw-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={done.map((row) => `${row.label} ${row.mean.toFixed(1)}/${row.max}`).join(", ") || "아직 마친 검사가 없어요"} onMouseLeave={() => setHover({})}>
        <line x1={C.x} y1={36} x2={C.x} y2={H - 44} className="pw-axis" />
        <line x1={40} y1={C.y} x2={W - 40} y2={C.y} className="pw-axis" />
        {[0.5, 1].map((ratio) => <circle key={ratio} cx={C.x} cy={C.y} r={R_IN + (R_OUT - R_IN) * ratio} className={`pw-ring ${ratio === 0.5 ? "mid" : ""}`} />)}
        {groups.map((group) => {
          const spot = corner[moduleQuadrant[group.module]];
          return <text key={group.module} x={spot.x} y={spot.y} textAnchor={spot.anchor} className={`pw-label title ${group.done ? "" : "pending"}`}>{group.title}{group.done ? "" : " · 검사 전"}</text>;
        })}
        {slices.map((slice, index) => {
          const row = slice.row;
          if (!row) return <path key={`p-${index}`} d={sector(R_IN, R_OUT, slice.a0, slice.a1)} className="pw-pending" />;
          const length = R_IN + (R_OUT - R_IN) * Math.max(0.02, row.score / 100);
          const label = labels.get(row.id)!;
          const reference = row.reference === undefined ? null : R_IN + (R_OUT - R_IN) * (row.reference / 100);
          return <g key={row.id} className={`pw-slice ${rowOn(row.id) ? "" : "dim"} ${row.id === activeRow ? "on" : ""}`}
            tabIndex={0} role="button" aria-label={`${row.label} 평균 ${row.mean.toFixed(1)} / ${row.max}`} aria-pressed={pinned === row.id}
            onMouseEnter={() => setHover({ row: row.id })} onFocus={() => setHover({ row: row.id })} onBlur={() => setHover({})}
            onClick={() => toggle(row.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(row.id); } }}>
            <path d={sector(R_IN, R_OUT, slice.a0, slice.a1)} className="pw-track" />
            <path d={sector(R_IN, length, slice.a0, slice.a1)} className="pw-bar" />
            {reference !== null && <path d={sector(reference - 1, reference + 1, slice.a0, slice.a1)} className="pw-ref" />}
            <text x={f(label.x)} y={f(label.y)} textAnchor={label.anchor} dominantBaseline="middle" className="pw-label">{row.short}</text>
          </g>;
        })}
        {links.map((link, index) => {
          const [x1, y1] = polar(R_IN - 3, midOf.get(link.from)!);
          const [x2, y2] = polar(R_IN - 3, midOf.get(link.to)!);
          return <g key={`${link.ruleId}-${index}`} className={`pw-link ${link.kind} ${linkOn(link, index) ? "" : "dim"}`} aria-hidden="true">
            <path d={`M${f(x1)},${f(y1)} Q${C.x},${C.y} ${f(x2)},${f(y2)}`} />
            <circle cx={f(x1)} cy={f(y1)} r={3.5} />
            <circle cx={f(x2)} cy={f(y2)} r={3.5} />
          </g>;
        })}
        <circle cx={C.x} cy={C.y} r={17} className="pw-me-halo" aria-hidden="true" />
        <circle cx={C.x} cy={C.y} r={7.5} className="pw-me" aria-hidden="true" />
      </svg>
      <figcaption className="pw-readout" aria-live="polite">{selected ? <><strong>{selected.label}</strong> {selected.mean.toFixed(1)} / {selected.max}</> : null}</figcaption>
    </figure>
    {doneCount >= 2 && <div>
      <h3 className="links-title">지표 사이의 연결</h3>
      {links.length > 0 ? <ul className="link-list">{links.map((link, index) => <li key={`${link.ruleId}-${index}`} className={hover.link === index ? "on" : ""} tabIndex={0}
        onMouseEnter={() => setHover({ link: index })} onMouseLeave={() => setHover({})} onFocus={() => setHover({ link: index })} onBlur={() => setHover({})}>
        <span className="link-kind link-key"><span><i className={link.kind} aria-hidden="true" />{link.kind === "resource" ? "함께 보이는 자원" : "함께 살펴볼 흐름"}</span></span>
        <strong>{link.title}</strong>
        <p>{link.text}</p>
        <small>{link.evidence.map((item) => `${item.label} ${item.score}`).join(" · ")}</small>
      </li>)}</ul> : <p className="plain-text">지금은 함께 두드러진 지표 조합이 없어요.</p>}
    </div>}
  </div>;
}
