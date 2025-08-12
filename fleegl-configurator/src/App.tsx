
import React, { useMemo, useState } from "react";

const PRICING = {
  manual: { box: 1200, frame: 1000, paneling: 800 },
  modular: { box: 1400, frame: 1200, paneling: 800 },
  false_ceiling: 60,
} as const;

const CATALOG = [
  { key: "wardrobe", label: "Wardrobe", defaultType: "box" },
  { key: "loft", label: "Loft", defaultType: "box" },
  { key: "dressing", label: "Dressing Table", defaultType: "frame" },
  { key: "tv", label: "TV Unit", defaultType: "box" },
  { key: "workspace", label: "Work Space Unit", defaultType: "box" },
  { key: "bed", label: "Bed", defaultType: "box" },
  { key: "bed_headboard", label: "Bed + Headboard", defaultType: "paneling" },
  { key: "window_storage", label: "Window Below Storage", defaultType: "box" },
  { key: "window_storage_cushion", label: "Window Storage + Cushion Seat", defaultType: "box" },
] as const;

const ROOMS = [
  "Master Bedroom",
  "Bedroom",
  "Kids Bedroom",
  "Guest Bedroom",
  "Living Room",
  "Dining",
  "Kitchen",
  "Pooja",
  "Bathroom",
  "Wash Area",
] as const;

type ItemType = "box" | "frame" | "paneling";

function currency(n: number | string | null | undefined) {
  if (n === "" || n == null || isNaN(Number(n))) return "—";
  return Number(n).toLocaleString("en-IN");
}

function downloadCSV(filename: string, rows: string[][]) {
  const csvContent = rows.map(r => r.map(v => `"${(v ?? "").replace(/"/g,'""')}"`).join(",")).join("\\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [client, setClient] = useState({
    name: "",
    phone: "",
    address: "",
    project: "",
    houseType: "2 BHK",
  });
  const [gst, setGst] = useState(18);
  const [advance, setAdvance] = useState<number | string>(0);

  type Entry = {
    id: string;
    room: string;
    addonKey: string;
    addonLabel: string;
    finish: "manual" | "modular";
    itemType: ItemType;
    length: number;
    height: number;
    area: number;
    rate: number;
    amount: number;
    remarks?: string;
  };

  const [entries, setEntries] = useState<Entry[]>([]);

  const [draft, setDraft] = useState({
    room: "Master Bedroom",
    addonKey: "wardrobe",
    finish: "manual" as "manual" | "modular",
    itemType: "box" as ItemType,
    length: "" as string | number,
    height: "" as string | number,
    remarks: "",
  });

  function onAddonChange(val: string) {
    const def = CATALOG.find(c => c.key === val)?.defaultType || "box";
    setDraft(d => ({ ...d, addonKey: val, itemType: def as ItemType }));
  }

  const area = useMemo(() => {
    const L = parseFloat(String(draft.length));
    const H = parseFloat(String(draft.height));
    if (isNaN(L) || isNaN(H)) return 0;
    return +(L * H).toFixed(2);
  }, [draft.length, draft.height]);
  const rate = useMemo(() => {
    const fin = draft.finish as "manual" | "modular";
    const t = draft.itemType as ItemType;
    return (PRICING as any)[fin][t] || 0;
  }, [draft.finish, draft.itemType]);
  const amount = useMemo(() => +(area * rate).toFixed(2), [area, rate]);

  function addLine() {
    if (!area || !rate) return;
    const addon = CATALOG.find(c => c.key === draft.addonKey);
    setEntries(prev => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2),
        room: draft.room,
        addonKey: draft.addonKey,
        addonLabel: addon?.label || draft.addonKey,
        finish: draft.finish as "manual" | "modular",
        itemType: draft.itemType as ItemType,
        length: parseFloat(String(draft.length)),
        height: parseFloat(String(draft.height)),
        area, rate, amount,
        remarks: draft.remarks || undefined,
      }
    ]);
    setDraft(d => ({ ...d, length: "", height: "", remarks: "" }));
  }
  function removeLine(id: string) {
    setEntries(prev => prev.filter(e => e.id !== id));
  }

  type FCR = { id: string; room: string; length: string; width: string; };
  const [fcRooms, setFcRooms] = useState<FCR[]>([]);
  function addFCRoom() {
    setFcRooms(prev => [...prev, { id: Math.random().toString(36).slice(2), room: "Master Bedroom", length: "", width: "" }]);
  }
  function updateFCRoom(id: string, patch: Partial<FCR>) {
    setFcRooms(prev => prev.map(r => r.id === id ? { ...r, ...patch } : r));
  }
  function removeFCRoom(id: string) { setFcRooms(prev => prev.filter(r => r.id != id)); }

  const subTotal = useMemo(() => entries.reduce((s, e) => s + (e.amount || 0), 0), [entries]);
  const fcTotal = useMemo(() => {
    return fcRooms.reduce((s, r) => {
      const L = parseFloat(r.length); const W = parseFloat(r.width);
      if (isNaN(L) || isNaN(W)) return s;
      return s + L * W * PRICING.false_ceiling;
    }, 0);
  }, [fcRooms]);
  const grand = subTotal + fcTotal;
  const gstAmt = +(grand * (gst || 0) / 100).toFixed(2);
  const totalIncl = +(grand + gstAmt).toFixed(2);
  const balance = +(totalIncl - (Number(advance) || 0)).toFixed(2);

  function exportCSV() {
    const rows: string[][] = [
      ["Client", client.name, "", "Phone", client.phone],
      ["Project", client.project, "", "House Type", client.houseType],
      ["Address", client.address],
      [],
      ["Room","Add-on","Finish","Type","Length (ft)","Height (ft)","Area (SFT)","Rate (₹/SFT)","Amount (₹)","Remarks"],
      ...entries.map(e => [
        e.room, e.addonLabel, e.finish, e.itemType,
        String(e.length), String(e.height),
        String(e.area), String(e.rate), String(e.amount), e.remarks || ""
      ]),
      [],
      ["False Ceiling @ ₹"+PRICING.false_ceiling+"/SFT"],
      ["Room","Length (ft)","Width (ft)","Area (SFT)","Amount (₹)"],
      ...fcRooms.map(r => {
        const L = parseFloat(r.length); const W = parseFloat(r.width);
        const a = isNaN(L)||isNaN(W) ? 0 : +(L*W).toFixed(2);
        const amt = +(a * PRICING.false_ceiling).toFixed(2);
        return [r.room, r.length, r.width, String(a), String(amt)];
      }),
      [],
      ["Subtotal (Carpentry)", "", "", "", "", "", "", "", String(subTotal)],
      ["False Ceiling Total", "", "", "", "", "", "", "", String(fcTotal)],
      ["GST %", String(gst), "", "GST Amount", String(gstAmt)],
      ["Grand Total", String(grand), "", "Total incl. GST", String(totalIncl)],
      ["Advance", String(advance), "", "Balance", String(balance)]
    ];
    downloadCSV(`Fleegl-Quotation-${client.name || "Client"}.csv`, rows);
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-neutral-950 text-neutral-100">
      <div className="container grid gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Fleegl – Quotation Configurator</h1>
          <div className="flex gap-2">
            <button className="btn" onClick={() => window.print()}>Print</button>
            <button className="btn btn-primary" onClick={exportCSV}>Export CSV</button>
          </div>
        </header>

        <div className="card grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm mb-1">Client Name</div>
            <input className="input" value={client.name} onChange={e=>setClient({...client, name:e.target.value})} placeholder="Name"/>
          </div>
          <div>
            <div className="text-sm mb-1">Phone</div>
            <input className="input" value={client.phone} onChange={e=>setClient({...client, phone:e.target.value})} placeholder="Phone"/>
          </div>
          <div>
            <div className="text-sm mb-1">Project</div>
            <input className="input" value={client.project} onChange={e=>setClient({...client, project:e.target.value})} placeholder="e.g., Vijayalaxmi Residence"/>
          </div>
          <div className="md:col-span-3">
            <div className="text-sm mb-1">Address</div>
            <input className="input" value={client.address} onChange={e=>setClient({...client, address:e.target.value})} placeholder="Address"/>
          </div>
          <div>
            <div className="text-sm mb-1">House Type</div>
            <select className="select" value={client.houseType} onChange={e=>setClient({...client, houseType:e.target.value})}>
              {["2 BHK","3 BHK","Villa","Duplex"].map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
        </div>

        <div className="card">
          <div className="text-lg font-semibold mb-4">Add Room Item</div>
          <div className="grid md:grid-cols-6 gap-3">
            <div className="md:col-span-2">
              <div className="text-sm mb-1">Room</div>
              <select className="select" value={draft.room} onChange={e=>setDraft(d=>({...d, room: e.target.value}))}>
                {ROOMS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <div className="text-sm mb-1">Add-on</div>
              <select className="select" value={draft.addonKey} onChange={e=>onAddonChange(e.target.value)}>
                {CATALOG.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <div className="text-sm mb-1">Finish</div>
              <select className="select" value={draft.finish} onChange={e=>setDraft(d=>({...d, finish: e.target.value as any}))}>
                <option value="manual">Manual</option>
                <option value="modular">Modular</option>
              </select>
            </div>
            <div>
              <div className="text-sm mb-1">Type</div>
              <select className="select" value={draft.itemType} onChange={e=>setDraft(d=>({...d, itemType: e.target.value as ItemType}))}>
                <option value="box">Box</option>
                <option value="frame">Frame</option>
                <option value="paneling">Paneling</option>
              </select>
            </div>
            <div>
              <div className="text-sm mb-1">Length (ft)</div>
              <input className="input" inputMode="decimal" value={draft.length} onChange={e=>setDraft(d=>({...d, length: e.target.value}))} placeholder="e.g., 7.5"/>
            </div>
            <div>
              <div className="text-sm mb-1">Height (ft)</div>
              <input className="input" inputMode="decimal" value={draft.height} onChange={e=>setDraft(d=>({...d, height: e.target.value}))} placeholder="e.g., 8"/>
            </div>
            <div className="md:col-span-2">
              <div className="text-sm mb-1">Area (SFT)</div>
              <div className="input">{area || "—"}</div>
            </div>
            <div>
              <div className="text-sm mb-1">Rate (₹/SFT)</div>
              <div className="input">{rate || "—"}</div>
            </div>
            <div>
              <div className="text-sm mb-1">Amount (₹)</div>
              <div className="input font-semibold">{amount ? currency(amount) : "—"}</div>
            </div>
            <div className="md:col-span-6">
              <div className="text-sm mb-1">Remarks</div>
              <input className="input" value={draft.remarks} onChange={e=>setDraft(d=>({...d, remarks: e.target.value}))} placeholder="Any notes..."/>
            </div>
            <div className="md:col-span-6 flex justify-end">
              <button className="btn btn-primary" onClick={addLine}>Add Item</button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="text-lg font-semibold mb-3">Items</div>
          {entries.length === 0 ? (
            <div className="text-neutral-400 text-sm">No items yet. Add your first item above.</div>
          ) : (
            <div className="grid gap-2">
              {entries.map(e => (
                <div key={e.id} className="row bg-neutral-800/60 rounded-xl p-3 border border-neutral-700">
                  <div className="col-span-2 text-sm font-medium">{e.room}</div>
                  <div className="col-span-3 text-sm">{e.addonLabel}</div>
                  <div className="col-span-1">{e.finish}</div>
                  <div className="col-span-1">{e.itemType}</div>
                  <div className="col-span-1 text-sm text-neutral-300">{e.length}×{e.height}</div>
                  <div className="col-span-1 text-sm">{e.area}</div>
                  <div className="col-span-1 text-sm">₹{currency(e.rate)}</div>
                  <div className="col-span-1 text-sm font-semibold">₹{currency(e.amount)}</div>
                  <div className="col-span-1 flex justify-end"><button className="btn" onClick={()=>removeLine(e.id)}>Remove</button></div>
                  {e.remarks && <div className="col-span-12 text-xs text-neutral-400 italic pl-1">{e.remarks}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <div className="text-lg font-semibold">False Ceiling (₹{PRICING.false_ceiling}/SFT)</div>
            <button className="btn" onClick={addFCRoom}>Add Room</button>
          </div>
          {fcRooms.length === 0 ? (
            <div className="text-neutral-400 text-sm">Add rooms to include false ceiling. Use Length × Width in ft.</div>
          ) : (
            <div className="grid gap-2">
              {fcRooms.map(r => {
                const L = parseFloat(r.length); const W = parseFloat(r.width);
                const a = isNaN(L)||isNaN(W) ? 0 : +(L*W).toFixed(2);
                const amt = a * PRICING.false_ceiling;
                return (
                  <div key={r.id} className="row bg-neutral-800/60 rounded-xl p-3 border border-neutral-700 items-center">
                    <div className="col-span-3">
                      <div className="text-sm mb-1">Room</div>
                      <select className="select" value={r.room} onChange={e=>updateFCRoom(r.id, { room: e.target.value })}>
                        {ROOMS.map(name => <option key={name} value={name}>{name}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <div className="text-sm mb-1">Length (ft)</div>
                      <input className="input" value={r.length} onChange={e=>updateFCRoom(r.id, { length: e.target.value })}/>
                    </div>
                    <div className="col-span-2">
                      <div className="text-sm mb-1">Width (ft)</div>
                      <input className="input" value={r.width} onChange={e=>updateFCRoom(r.id, { width: e.target.value })}/>
                    </div>
                    <div className="col-span-3">
                      <div className="text-sm mb-1">Area × Rate</div>
                      <div className="input">{a ? `${a} SFT × ₹${PRICING.false_ceiling} = ₹${currency(amt)}` : "—"}</div>
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <button className="btn" onClick={()=>removeFCRoom(r.id)}>Remove</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card grid md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <div className="flex justify-between text-sm"><span>Carpentry Subtotal</span><span>₹{currency(entries.reduce((s,e)=>s+e.amount,0))}</span></div>
            <div className="flex justify-between text-sm mt-2"><span>False Ceiling</span><span>₹{currency(fcTotal)}</span></div>
            <div className="hr"></div>
            <div className="flex justify-between text-sm font-medium"><span>Grand Total</span><span>₹{currency(grand)}</span></div>
          </div>
          <div className="md:col-span-3 grid grid-cols-2 gap-3">
            <div>
              <div className="text-sm mb-1">GST %</div>
              <input className="input" value={gst} onChange={e=>setGst(Number(e.target.value)||0)} />
            </div>
            <div className="flex items-end justify-between">
              <div className="text-sm">GST Amount</div>
              <div className="font-medium">₹{currency((grand * (gst||0))/100)}</div>
            </div>
            <div className="col-span-2 hr"></div>
            <div className="flex items-end justify-between col-span-2 text-base font-semibold">
              <div>Total incl. GST</div>
              <div>₹{currency(grand + (grand*(gst||0))/100)}</div>
            </div>
            <div>
              <div className="text-sm mb-1">Advance Received</div>
              <input className="input" value={advance} onChange={e=>setAdvance(e.target.value)} />
            </div>
            <div className="flex items-end justify-between">
              <div className="text-sm">Balance</div>
              <div className="font-semibold">₹{currency(grand + (grand*(gst||0))/100 - (Number(advance)||0))}</div>
            </div>
          </div>
        </div>

        <footer className="text-xs text-neutral-400">
          Rates — Manual: Box ₹1200, Frame ₹1000, Paneling ₹800. Modular: Box ₹1400, Frame ₹1200, Paneling ₹800. False ceiling ₹60/SFT.
        </footer>
      </div>
    </div>
  );
}
