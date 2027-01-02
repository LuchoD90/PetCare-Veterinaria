import { useState, type FormEvent } from 'react';
import { api, type Mascota } from '../lib/api';
import { nowInBuenosAires } from '../../shared/schedule';

export const ESPECIES = ['Perro', 'Gato', 'Ave', 'Conejo', 'Roedor', 'Reptil', 'Otro'];

export default function MascotaForm({ mascota, onSaved, onCancel }: { mascota?: Mascota; onSaved: (id: number) => void; onCancel?: () => void }) {
  const [form, setForm] = useState({
    nombre: mascota?.nombre ?? '',
    especie: mascota?.especie ?? 'Perro',
    raza: mascota?.raza ?? '',
    nacimiento: mascota?.nacimiento ?? '',
    notas: mascota?.notas ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ id: number }>(mascota ? `/mascotas/${mascota.id}` : '/mascotas', {
        method: mascota ? 'PATCH' : 'POST',
        body: form,
      });
      onSaved(res.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="m-nombre">
          Nombre
        </label>
        <input id="m-nombre" className="input" required maxLength={60} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="m-especie">
          Especie
        </label>
        <select id="m-especie" className="input" value={form.especie} onChange={(e) => setForm({ ...form, especie: e.target.value })}>
          {ESPECIES.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="m-raza">
          Raza <span className="font-normal text-brand-800/50">(opcional)</span>
        </label>
        <input id="m-raza" className="input" maxLength={60} value={form.raza} onChange={(e) => setForm({ ...form, raza: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="m-nac">
          Nacimiento <span className="font-normal text-brand-800/50">(aprox.)</span>
        </label>
        <input id="m-nac" type="date" className="input" max={nowInBuenosAires().date} value={form.nacimiento} onChange={(e) => setForm({ ...form, nacimiento: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="m-notas">
          Notas <span className="font-normal text-brand-800/50">(alergias, medicación, carácter)</span>
        </label>
        <textarea id="m-notas" className="input min-h-20" maxLength={500} value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
      </div>
      {error && <p className="text-sm font-semibold text-red-700 sm:col-span-2">{error}</p>}
      <div className="flex justify-end gap-2 sm:col-span-2">
        {onCancel && (
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
        )}
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Guardando…' : mascota ? 'Guardar cambios' : 'Agregar mascota'}
        </button>
      </div>
    </form>
  );
}
