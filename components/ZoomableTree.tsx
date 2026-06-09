'use client';

import Link from 'next/link';
import { Minus, Move, Plus, RotateCcw, UserRound } from 'lucide-react';
import { useRef, useState } from 'react';

type Node = {
  id: string;
  fullName: string;
  branchName?: string | null;
  generation?: number | null;
  profilePhotoUrl?: string | null;
  children: Node[];
};

function TreeNode({ node }: { node: Node }) {
  return (
    <li>
      <span className="tree-node tree-node-rich">
        <span className="avatar mini-avatar" aria-hidden="true">
          {node.profilePhotoUrl ? <img src={node.profilePhotoUrl} alt="" /> : <UserRound size={16} />}
        </span>
        <span className="tree-node-text">
          <Link href={`/people/${node.id}`}><strong>{node.fullName}</strong></Link>
          <small>{[node.generation ? `Generasi ${node.generation}` : null, node.branchName].filter(Boolean).join(' · ')}</small>
        </span>
      </span>
      {node.children.length ? (
        <ul>
          {node.children.map((child) => <TreeNode key={child.id} node={child} />)}
        </ul>
      ) : null}
    </li>
  );
}

export function ZoomableTree({ trees }: { trees: Node[] }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  function zoomBy(delta: number) {
    setScale((current) => Math.min(2.2, Math.max(0.45, Number((current + delta).toFixed(2)))));
  }

  function reset() {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }

  return (
    <section className="card tree-card zoom-tree-card">
      <div className="tree-toolbar">
        <span><Move size={16} /> Geser area pohon, gunakan tombol untuk zoom.</span>
        <div className="tree-toolbar-actions">
          <button className="button" type="button" onClick={() => zoomBy(-0.1)} aria-label="Perkecil"><Minus size={16} /></button>
          <strong>{Math.round(scale * 100)}%</strong>
          <button className="button" type="button" onClick={() => zoomBy(0.1)} aria-label="Perbesar"><Plus size={16} /></button>
          <button className="button" type="button" onClick={reset}><RotateCcw size={16} />Reset</button>
        </div>
      </div>
      <div
        className={`tree-viewport${dragging ? ' is-dragging' : ''}`}
        onPointerDown={(event) => {
          setDragging(true);
          dragStart.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!dragging) return;
          setOffset({
            x: dragStart.current.ox + event.clientX - dragStart.current.x,
            y: dragStart.current.oy + event.clientY - dragStart.current.y
          });
        }}
        onPointerUp={(event) => {
          setDragging(false);
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => setDragging(false)}
        onWheel={(event) => {
          if (!event.ctrlKey && !event.metaKey) return;
          event.preventDefault();
          zoomBy(event.deltaY > 0 ? -0.08 : 0.08);
        }}
      >
        <div className="tree-canvas" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}>
          {trees.length ? (
            <ul className="tree-list">
              {trees.map((tree) => <TreeNode key={tree.id} node={tree} />)}
            </ul>
          ) : (
            <div className="empty">Belum ada relasi yang dapat membentuk pohon keluarga.</div>
          )}
        </div>
      </div>
    </section>
  );
}
