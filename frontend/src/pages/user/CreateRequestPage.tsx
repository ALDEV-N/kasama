import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";

const tomorrowIso = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
};

export function CreateRequestPage() {
  const { token } = useAuth();
  const nav = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    senderName: "",
    senderContact: "",
    receiverName: "",
    receiverContact: "",
    pickupAddress: "",
    dropoffAddress: "",
    packageType: "",
    packageDescription: "",
    declaredValue: 0,
    deliveryDate: tomorrowIso(),
    paymentMethod: "Cash",
    specialInstructions: ""
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const body = {
        ...form,
        deliveryDate: new Date(form.deliveryDate),
        specialInstructions: form.specialInstructions || null
      };
      const data = await api.createRequest(token!, body);
      nav(`/app/requests/${data.request.id}`);
    } catch (err: any) {
      setError(err?.message || "Failed to create request");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-semibold">Create Delivery Request</div>
        <div className="text-sm text-slate-400">Fill in the details. Risk scoring will be computed automatically.</div>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="label mb-1">Sender name</div>
            <input className="input" value={form.senderName} onChange={(e) => set("senderName", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Sender contact</div>
            <input className="input" value={form.senderContact} onChange={(e) => set("senderContact", e.target.value)} placeholder="+63917..." />
          </div>
          <div>
            <div className="label mb-1">Receiver name</div>
            <input className="input" value={form.receiverName} onChange={(e) => set("receiverName", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Receiver contact</div>
            <input className="input" value={form.receiverContact} onChange={(e) => set("receiverContact", e.target.value)} placeholder="+63918..." />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="label mb-1">Pickup address</div>
            <input className="input" value={form.pickupAddress} onChange={(e) => set("pickupAddress", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Dropoff address</div>
            <input className="input" value={form.dropoffAddress} onChange={(e) => set("dropoffAddress", e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="label mb-1">Package type</div>
            <input className="input" value={form.packageType} onChange={(e) => set("packageType", e.target.value)} placeholder="Documents / Box / Electronics" />
          </div>
          <div>
            <div className="label mb-1">Declared value</div>
            <input
              className="input"
              type="number"
              min={0}
              value={form.declaredValue}
              onChange={(e) => set("declaredValue", Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <div className="label mb-1">Package description</div>
          <textarea className="input min-h-[90px]" value={form.packageDescription} onChange={(e) => set("packageDescription", e.target.value)} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="label mb-1">Delivery date</div>
            <input className="input" type="date" value={form.deliveryDate} onChange={(e) => set("deliveryDate", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Payment method</div>
            <select className="input" value={form.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value)}>
              <option>Cash</option>
              <option>Card</option>
              <option>Online Transfer</option>
              <option>Crypto</option>
            </select>
          </div>
        </div>

        <div>
          <div className="label mb-1">Special instructions (optional)</div>
          <textarea className="input min-h-[70px]" value={form.specialInstructions} onChange={(e) => set("specialInstructions", e.target.value)} placeholder="Call upon arrival..." />
        </div>

      {error ? (
        <div className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800 whitespace-pre-line">
          {error}
        </div>
      ) : null}

        <div className="flex justify-end">
          <button className="btn-primary" disabled={isLoading}>
            {isLoading ? "Submitting..." : "Submit Request"}
          </button>
        </div>
      </form>
    </div>
  );
}

