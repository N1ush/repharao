"use client";

import { useState, useRef } from "react";

type AlgoKey = "bubble" | "selection" | "insertion" | "merge" | "quick" | "heap";
type BarState = "default" | "comparing" | "swapping" | "sorted" | "pivot";

const ALGO_INFO: Record<AlgoKey, { name: string; desc: string; time: string; space: string }> = {
  bubble: {
    name: "Bubble Sort",
    desc: "Repeatedly compares adjacent elements and swaps them if out of order. Larger elements bubble to the top each pass.",
    time: "O(n²)",
    space: "O(1)",
  },
  selection: {
    name: "Selection Sort",
    desc: "Scans the unsorted region for the minimum element and places it at the start, shrinking the unsorted region by one each round.",
    time: "O(n²)",
    space: "O(1)",
  },
  insertion: {
    name: "Insertion Sort",
    desc: "Builds the sorted array one item at a time. Each new element shifts past larger sorted elements until it finds its correct slot.",
    time: "O(n²)",
    space: "O(1)",
  },
  merge: {
    name: "Merge Sort",
    desc: "Divide-and-conquer: splits the array recursively until single elements, then merges sorted halves. Stable with guaranteed O(n log n).",
    time: "O(n log n)",
    space: "O(n)",
  },
  quick: {
    name: "Quick Sort",
    desc: "Picks a pivot, partitions smaller elements left and larger ones right, then recursively sorts each partition. Fast in practice.",
    time: "O(n log n) avg",
    space: "O(log n)",
  },
  heap: {
    name: "Heap Sort",
    desc: "Builds a max-heap, then repeatedly extracts the root (maximum) to place it at the end. In-place with O(n log n) guaranteed.",
    time: "O(n log n)",
    space: "O(1)",
  },
};

const BAR_BASE = "flex-1 min-w-0 rounded-t transition-colors duration-75";
const BAR_COLORS: Record<BarState, string> = {
  default: "bg-blue-500",
  comparing: "bg-amber-400",
  swapping: "bg-rose-500",
  sorted: "bg-emerald-500",
  pivot: "bg-violet-500",
};

function makeArray(n: number): number[] {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 340) + 40);
}

export default function SortPage() {
  const [array, setArray] = useState<number[]>(() => makeArray(50));
  const [size, setSize] = useState(50);
  const [speed, setSpeed] = useState(5);
  const [algorithm, setAlgorithm] = useState<AlgoKey>("bubble");
  const [isRunning, setIsRunning] = useState(false);
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState<"Ready" | "Sorting..." | "Done!" | "Stopped">("Ready");

  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const stopRef = useRef(false);
  const speedRef = useRef(5);

  const getDelay = () => Math.max(1, Math.round(200 / (speedRef.current * 2.5)));
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const bar = (i: number, val: number, state: BarState) => {
    const el = barsRef.current[i];
    if (!el) return;
    el.style.height = `${val}px`;
    el.className = `${BAR_BASE} ${BAR_COLORS[state]}`;
  };

  const reset = () => {
    const arr = makeArray(size);
    setArray(arr);
    barsRef.current = new Array(size).fill(null);
    setComparisons(0);
    setSwaps(0);
    setElapsed(0);
    setStatus("Ready");
  };

  // ── SORT ENGINE ─────────────────────────────────────────────────────────────
  const runSort = async () => {
    stopRef.current = false;
    setIsRunning(true);
    setStatus("Sorting...");
    setComparisons(0);
    setSwaps(0);

    const arr = [...array];
    let cmp = 0;
    let swp = 0;
    const start = Date.now();
    const pushStats = () => { setComparisons(cmp); setSwaps(swp); };

    const timer = setInterval(() => setElapsed(Date.now() - start), 100);

    // ── BUBBLE SORT ────────────────────────────────────────────────────────────
    const bubble = async () => {
      const n = arr.length;
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          if (stopRef.current) return;
          cmp++;
          bar(j, arr[j], "comparing");
          bar(j + 1, arr[j + 1], "comparing");
          await sleep(getDelay());
          if (arr[j] > arr[j + 1]) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            swp++;
            bar(j, arr[j], "swapping");
            bar(j + 1, arr[j + 1], "swapping");
            await sleep(getDelay());
          }
          bar(j, arr[j], "default");
          bar(j + 1, arr[j + 1], "default");
          pushStats();
        }
        bar(n - i - 1, arr[n - i - 1], "sorted");
      }
      bar(0, arr[0], "sorted");
    };

    // ── SELECTION SORT ─────────────────────────────────────────────────────────
    const selection = async () => {
      const n = arr.length;
      for (let i = 0; i < n - 1; i++) {
        if (stopRef.current) return;
        let minIdx = i;
        bar(i, arr[i], "pivot");
        for (let j = i + 1; j < n; j++) {
          if (stopRef.current) return;
          cmp++;
          bar(j, arr[j], "comparing");
          await sleep(getDelay());
          if (arr[j] < arr[minIdx]) {
            if (minIdx !== i) bar(minIdx, arr[minIdx], "default");
            minIdx = j;
            bar(minIdx, arr[minIdx], "pivot");
          } else {
            bar(j, arr[j], "default");
          }
          pushStats();
        }
        if (minIdx !== i) {
          [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
          swp++;
          bar(i, arr[i], "swapping");
          bar(minIdx, arr[minIdx], "swapping");
          await sleep(getDelay() * 2);
          bar(minIdx, arr[minIdx], "default");
        }
        bar(i, arr[i], "sorted");
        pushStats();
      }
      bar(n - 1, arr[n - 1], "sorted");
    };

    // ── INSERTION SORT ─────────────────────────────────────────────────────────
    const insertion = async () => {
      const n = arr.length;
      bar(0, arr[0], "sorted");
      for (let i = 1; i < n; i++) {
        if (stopRef.current) return;
        const key = arr[i];
        let j = i - 1;
        bar(i, arr[i], "comparing");
        await sleep(getDelay());
        while (j >= 0 && arr[j] > key) {
          if (stopRef.current) return;
          cmp++;
          swp++;
          arr[j + 1] = arr[j];
          bar(j + 1, arr[j + 1], "swapping");
          await sleep(getDelay());
          bar(j + 1, arr[j + 1], "sorted");
          j--;
          pushStats();
        }
        arr[j + 1] = key;
        bar(j + 1, arr[j + 1], "sorted");
      }
    };

    // ── MERGE SORT ─────────────────────────────────────────────────────────────
    const merge = async () => {
      const mergeHalves = async (l: number, m: number, r: number) => {
        const left = arr.slice(l, m + 1);
        const right = arr.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        while (i < left.length && j < right.length) {
          if (stopRef.current) return;
          cmp++;
          bar(l + i, left[i], "comparing");
          bar(m + 1 + j, right[j], "comparing");
          await sleep(getDelay());
          if (left[i] <= right[j]) {
            arr[k] = left[i++];
          } else {
            arr[k] = right[j++];
            swp++;
          }
          bar(k, arr[k], "swapping");
          await sleep(getDelay() / 2);
          k++;
          pushStats();
        }
        while (i < left.length) { arr[k] = left[i++]; bar(k, arr[k], "sorted"); k++; }
        while (j < right.length) { arr[k] = right[j++]; bar(k, arr[k], "sorted"); k++; }
      };
      const sortRange = async (l: number, r: number): Promise<void> => {
        if (l >= r || stopRef.current) return;
        const m = Math.floor((l + r) / 2);
        await sortRange(l, m);
        await sortRange(m + 1, r);
        await mergeHalves(l, m, r);
      };
      await sortRange(0, arr.length - 1);
    };

    // ── QUICK SORT ─────────────────────────────────────────────────────────────
    const quick = async () => {
      const partition = async (lo: number, hi: number): Promise<number> => {
        const pivot = arr[hi];
        bar(hi, pivot, "pivot");
        let i = lo - 1;
        for (let j = lo; j < hi; j++) {
          if (stopRef.current) return i + 1;
          cmp++;
          bar(j, arr[j], "comparing");
          await sleep(getDelay());
          if (arr[j] <= pivot) {
            i++;
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swp++;
            bar(i, arr[i], "swapping");
            bar(j, arr[j], "swapping");
            await sleep(getDelay());
            bar(i, arr[i], "default");
          }
          bar(j, arr[j], "default");
          bar(hi, pivot, "pivot");
          pushStats();
        }
        [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
        swp++;
        bar(i + 1, arr[i + 1], "sorted");
        bar(hi, arr[hi], "default");
        return i + 1;
      };
      const sortRange = async (lo: number, hi: number): Promise<void> => {
        if (lo >= hi || stopRef.current) return;
        const pi = await partition(lo, hi);
        await sortRange(lo, pi - 1);
        await sortRange(pi + 1, hi);
      };
      await sortRange(0, arr.length - 1);
    };

    // ── HEAP SORT ──────────────────────────────────────────────────────────────
    const heap = async () => {
      const n = arr.length;
      const heapify = async (size: number, root: number): Promise<void> => {
        let largest = root;
        const l = 2 * root + 1;
        const r = 2 * root + 2;
        if (l < size) {
          cmp++;
          bar(l, arr[l], "comparing");
          bar(largest, arr[largest], "pivot");
          await sleep(getDelay());
          if (arr[l] > arr[largest]) largest = l;
          bar(l, arr[l], "default");
        }
        if (r < size) {
          cmp++;
          bar(r, arr[r], "comparing");
          bar(largest, arr[largest], "pivot");
          await sleep(getDelay());
          if (arr[r] > arr[largest]) largest = r;
          bar(r, arr[r], "default");
        }
        if (largest !== root) {
          [arr[root], arr[largest]] = [arr[largest], arr[root]];
          swp++;
          bar(root, arr[root], "swapping");
          bar(largest, arr[largest], "swapping");
          await sleep(getDelay());
          bar(root, arr[root], "default");
          bar(largest, arr[largest], "default");
          await heapify(size, largest);
        } else {
          bar(root, arr[root], "default");
        }
        pushStats();
      };
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        if (stopRef.current) return;
        await heapify(n, i);
      }
      for (let i = n - 1; i > 0; i--) {
        if (stopRef.current) return;
        [arr[0], arr[i]] = [arr[i], arr[0]];
        swp++;
        bar(0, arr[0], "swapping");
        bar(i, arr[i], "sorted");
        await sleep(getDelay());
        await heapify(i, 0);
      }
      bar(0, arr[0], "sorted");
    };

    const algos: Record<AlgoKey, () => Promise<void>> = {
      bubble, selection, insertion, merge, quick, heap,
    };

    await algos[algorithm]();

    clearInterval(timer);
    setElapsed(Date.now() - start);
    setComparisons(cmp);
    setSwaps(swp);

    if (!stopRef.current) {
      barsRef.current.forEach((el) => {
        if (el) el.className = `${BAR_BASE} ${BAR_COLORS.sorted}`;
      });
      setStatus("Done!");
    } else {
      setStatus("Stopped");
    }

    setArray(arr);
    setIsRunning(false);
  };

  // ── RENDER ───────────────────────────────────────────────────────────────────
  const info = ALGO_INFO[algorithm];
  const statusColor =
    status === "Done!" ? "text-emerald-400"
    : status === "Stopped" ? "text-rose-400"
    : status === "Sorting..." ? "text-amber-400"
    : "text-slate-400";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="mx-auto max-w-5xl space-y-5">

        {/* Header */}
        <div className="text-center pt-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
            Sorting Visualizer
          </h1>
          <p className="mt-1.5 text-slate-400 text-sm">
            Six classic algorithms — animated in real time
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-5 items-end rounded-2xl bg-slate-900 border border-slate-800 px-6 py-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Algorithm
            </label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as AlgoKey)}
              disabled={isRunning}
              className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500 disabled:opacity-50 cursor-pointer"
            >
              {(Object.entries(ALGO_INFO) as [AlgoKey, typeof ALGO_INFO[AlgoKey]][]).map(([k, v]) => (
                <option key={k} value={k}>{v.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 min-w-[150px]">
            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Array Size: <span className="text-slate-300">{size}</span>
            </label>
            <input
              type="range" min={10} max={150} value={size}
              disabled={isRunning}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSize(v);
                if (!isRunning) {
                  const arr = makeArray(v);
                  setArray(arr);
                  barsRef.current = new Array(v).fill(null);
                  setComparisons(0); setSwaps(0); setElapsed(0); setStatus("Ready");
                }
              }}
              className="accent-violet-500 disabled:opacity-50 cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1.5 min-w-[150px]">
            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Speed: <span className="text-slate-300">{speed}</span>
            </label>
            <input
              type="range" min={1} max={10} value={speed}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSpeed(v);
                speedRef.current = v;
              }}
              className="accent-violet-500 cursor-pointer"
            />
          </div>

          <div className="flex gap-2 ml-auto">
            <button
              onClick={reset}
              disabled={isRunning}
              className="rounded-lg px-4 py-2 text-sm font-semibold bg-slate-800 border border-slate-700 hover:border-violet-500 hover:text-violet-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Generate
            </button>
            <button
              onClick={runSort}
              disabled={isRunning}
              className="rounded-lg px-5 py-2 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sort
            </button>
            <button
              onClick={() => { stopRef.current = true; }}
              disabled={!isRunning}
              className="rounded-lg px-4 py-2 text-sm font-semibold border border-rose-700 text-rose-400 hover:bg-rose-600 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Stop
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          {([
            { label: "Comparisons", value: comparisons.toLocaleString(), color: "text-violet-400" },
            { label: "Swaps", value: swaps.toLocaleString(), color: "text-blue-400" },
            { label: "Elapsed", value: `${elapsed} ms`, color: "text-teal-400" },
            { label: "Status", value: status, color: statusColor },
          ] as const).map(({ label, value, color }) => (
            <div key={label} className="rounded-xl bg-slate-900 border border-slate-800 py-4 text-center">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1.5">{label}</div>
              <div className={`text-xl font-bold tabular-nums ${color}`}>{value}</div>
            </div>
          ))}
        </div>

        {/* Visualization */}
        <div className="h-[380px] rounded-2xl bg-slate-900 border border-slate-800 p-4 flex items-end gap-px overflow-hidden">
          {array.map((val, i) => (
            <div
              key={i}
              ref={(el) => { barsRef.current[i] = el; }}
              className={`${BAR_BASE} ${BAR_COLORS.default}`}
              style={{ height: `${val}px` }}
            />
          ))}
        </div>

        {/* Info + Legend */}
        <div className="grid sm:grid-cols-[1fr_auto] gap-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-violet-900/60 text-violet-300">
                {info.time}
              </span>
              <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-teal-900/60 text-teal-300">
                Space {info.space}
              </span>
            </div>
            <h3 className="text-base font-semibold text-slate-100 mb-1">{info.name}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{info.desc}</p>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col gap-2.5 min-w-[160px]">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Legend</p>
            {(["default", "comparing", "swapping", "sorted", "pivot"] as BarState[]).map((state) => (
              <div key={state} className="flex items-center gap-2.5 text-sm text-slate-400 capitalize">
                <div className={`w-3.5 h-3.5 rounded-sm flex-shrink-0 ${BAR_COLORS[state]}`} />
                {state}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
