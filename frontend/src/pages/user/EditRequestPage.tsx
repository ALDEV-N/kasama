import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { Loading } from "../../components/Loading";
import type { DeliveryRequest } from "../../types";

export function EditRequestPage() {
  const { id } = useParams();
  const reqId = Number(id);
  const { token } = useAuth();
  const nav = useNavigate();
  const [item, setItem] = useState<DeliveryRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState<any>(null);

  function set<K extends string>(key: K, value: any) {
    setForm((p: any) => ({ ...p, [key]: value }));
  }

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        const data = await api.myRequest(token!, reqId);
        if (!mounted) return;
        setItem(data.request);
        setForm({
          senderName: data.request.senderName,
          senderContact: data.request.senderContact,
          receiverName: data.request.receiverName,
          receiverContact: data.request.receiverContact,
          pickupAddress: data.request.pickupAddress,
          dropoffAddress: data.request.dropoffAddress,
          packageType: data.request.packageType,
          packageDescription: data.request.packageDescription,
          declaredValue: Number(data.request.declaredValue),
          deliveryDate: new Date(data.request.deliveryDate).toISOString().slice(0, 10),
          paymentMethod: data.request.paymentMethod,
          specialInstructions: data.request.specialInstructions || ""
        });
      } catch (e: any) {
        if (mounted) setError(e?.message || "Failed to load");
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, [token, reqId]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const body = {
        ...form,
        deliveryDate: new Date(form.deliveryDate),
        specialInstructions: form.specialInstructions || null
      };
      await api.updateMyRequest(token!, reqId, body);
      nav(`/app/requests/${reqId}`);
    } catch (e: any) {
      setError(e?.message || "Save failed");
    } finally {
      setIsSaving(false);
    }
  }

  if (error) return <div className="card border border-rose-800 bg-rose-950/40 text-rose-200">{error}</div>;
  if (!item || !form) return <Loading label="Loading edit form..." />;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-lg font-semibold">Edit Request #{item.id}</div>
        <div className="text-sm text-slate-400">Only PENDING requests can be edited.</div>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="label mb-1">Sender name</div>
            <input className="input" value={form.senderName} onChange={(e) => set("senderName", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Sender contact</div>
            <input className="input" value={form.senderContact} onChange={(e) => set("senderContact", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Receiver name</div>
            <input className="input" value={form.receiverName} onChange={(e) => set("receiverName", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Receiver contact</div>
            <input className="input" value={form.receiverContact} onChange={(e) => set("receiverContact", e.target.value)} />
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
            <input className="input" value={form.packageType} onChange={(e) => set("packageType", e.target.value)} />
          </div>
          <div>
            <div className="label mb-1">Declared value</div>
            <input className="input" type="number" min={0} value={form.declaredValue} onChange={(e) => set("declaredValue", Number(e.target.value))} />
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
          <textarea className="input min-h-[70px]" value={form.specialInstructions} onChange={(e) => set("specialInstructions", e.target.value)} />
        </div>

        {error ? (
          <div className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800 whitespace-pre-line">
            {error}
          </div>
        ) : null}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={() => nav(-1)}>
            Cancel
          </button>
          <button className="btn-primary" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

