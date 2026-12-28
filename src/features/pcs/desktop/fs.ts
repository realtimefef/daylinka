import { useState } from 'react'
import { create } from 'zustand'
import type { CloudPc } from '@/store/compute'
import { seedTree, type FsDir, type FsFile, type FsNode } from './fsSeed'
import { basename, dirname, isValidName, splitPath, type OsFamily } from './paths'

export type { FsDir, FsFile, FsNode }

/**
 * One filesystem per cloud PC, shared by Terminal, Files and the text editor.
 * Persisted to localStorage under kairo:pcfs:<pcId>. The compute store clears
 * that key when a PC is deleted or a snapshot is restored, so it re-seeds.
 */
interface FsState {
  roots: Record<string, FsDir>
}

export const useFsStore = create<FsState>(() => ({ roots: {} }))

const storageKey = (pcId: string) => `kairo:pcfs:${pcId}`

function isDir(node: unknown): node is FsDir {
  return typeof node === 'object' && node !== null && (node as FsDir).type === 'dir' && typeof (node as FsDir).children === 'object'
}

function save(pcId: string, root: FsDir) {
  try {
    localStorage.setItem(storageKey(pcId), JSON.stringify(root))
  } catch {
    /* storage full or unavailable: keep working in memory */
  }
}

/** Read the saved filesystem (or seed a fresh one) into memory. */
export function loadFs(pc: CloudPc, family: OsFamily, user: string, hostname: string) {
  let root: FsDir | null = null
  try {
    const raw = localStorage.getItem(storageKey(pc.id))
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (isDir(parsed)) root = parsed
  } catch {
    root = null
  }
  if (!root) {
    root = seedTree(pc, family, user, hostname)
    save(pc.id, root)
  }
  useFsStore.setState((s) => ({ roots: { ...s.roots, [pc.id]: root } }))
  return root
}

export function getNode(root: FsDir, path: string): FsNode | null {
  let node: FsNode = root
  for (const part of splitPath(path)) {
    if (node.type !== 'dir') return null
    const next: FsNode | undefined = node.children[part]
    if (!next) return null
    node = next
  }
  return node
}

/** Immutable update of the directory at `parts`. */
function updateDir(root: FsDir, parts: string[], fn: (d: FsDir) => FsDir): FsDir {
  if (!parts.length) return fn(root)
  const [head, ...rest] = parts
  const child = root.children[head!]
  if (!child || child.type !== 'dir') return root
  return { ...root, children: { ...root.children, [head!]: updateDir(child, rest, fn) } }
}

export interface DirEntry {
  name: string
  path: string
  node: FsNode
}

export function listDir(root: FsDir, path: string, showHidden = false): DirEntry[] | null {
  const node = getNode(root, path)
  if (!node || node.type !== 'dir') return null
  return Object.entries(node.children)
    .filter(([name]) => showHidden || !name.startsWith('.'))
    .map(([name, child]) => ({ name, path: path === '/' ? `/${name}` : `${path}/${name}`, node: child }))
    .sort((a, b) => (a.node.type === b.node.type ? a.name.localeCompare(b.name) : a.node.type === 'dir' ? -1 : 1))
}

export function nodeSize(node: FsNode): number {
  if (node.type === 'file') return new Blob([node.content]).size
  return Object.values(node.children).reduce((sum, c) => sum + nodeSize(c), 0)
}

export interface FsOps {
  root: () => FsDir
  read: (path: string) => FsNode | null
  /** Each mutation returns an error message, or null on success. */
  writeFile: (path: string, content: string, append?: boolean) => string | null
  touch: (path: string) => string | null
  mkdir: (path: string, parents?: boolean) => string | null
  remove: (path: string, recursive?: boolean) => string | null
}

export function fsOps(pcId: string): FsOps {
  const root = () => useFsStore.getState().roots[pcId] ?? { type: 'dir' as const, children: {}, modified: new Date().toISOString() }
  const commit = (next: FsDir) => {
    useFsStore.setState((s) => ({ roots: { ...s.roots, [pcId]: next } }))
    save(pcId, next)
  }
  const now = () => new Date().toISOString()

  const putChild = (path: string, make: (existing: FsNode | undefined) => FsNode | string): string | null => {
    const name = basename(path)
    const parentPath = dirname(path)
    const parent = getNode(root(), parentPath)
    if (!parent) return `${parentPath}: No such file or directory`
    if (parent.type !== 'dir') return `${parentPath}: Not a directory`
    if (!isValidName(name)) return `${name}: Invalid name`
    const made = make(parent.children[name])
    if (typeof made === 'string') return made
    commit(updateDir(root(), splitPath(parentPath), (d) => ({ ...d, modified: now(), children: { ...d.children, [name]: made } })))
    return null
  }

  return {
    root,
    read: (path) => getNode(root(), path),
    writeFile: (path, content, append = false) =>
      putChild(path, (existing) => {
        if (existing?.type === 'dir') return `${basename(path)}: Is a directory`
        const prev = existing?.type === 'file' ? existing.content : ''
        return { type: 'file', content: append ? prev + content : content, modified: now() }
      }),
    touch: (path) =>
      putChild(path, (existing) => {
        if (existing) return { ...existing, modified: now() }
        return { type: 'file', content: '', modified: now() }
      }),
    mkdir: (path, parents = false) => {
      if (parents) {
        const parts = splitPath(path)
        for (let i = 1; i <= parts.length; i++) {
          const sub = '/' + parts.slice(0, i).join('/')
          const node = getNode(root(), sub)
          if (node?.type === 'file') return `${sub}: Not a directory`
          if (!node) {
            const err = putChild(sub, () => ({ type: 'dir', children: {}, modified: now() }))
            if (err) return err
          }
        }
        return null
      }
      return putChild(path, (existing) => (existing ? `${basename(path)}: File exists` : { type: 'dir', children: {}, modified: now() }))
    },
    remove: (path, recursive = false) => {
      const node = getNode(root(), path)
      if (!node) return `${path}: No such file or directory`
      if (splitPath(path).length === 0) return 'Refusing to remove the root folder'
      if (node.type === 'dir' && !recursive && Object.keys(node.children).length) return `${basename(path)}: Is a directory (use rm -r)`
      const name = basename(path)
      commit(
        updateDir(root(), splitPath(dirname(path)), (d) => {
          const children = { ...d.children }
          delete children[name]
          return { ...d, modified: now(), children }
        }),
      )
      return null
    },
  }
}

/** Load this PC's filesystem on mount and subscribe to changes. */
export function useFs(pc: CloudPc, family: OsFamily, user: string, hostname: string) {
  useState(() => loadFs(pc, family, user, hostname))
  const root = useFsStore((s) => s.roots[pc.id])
  const [ops] = useState(() => fsOps(pc.id))
  return { root: root ?? ops.root(), ops }
}
