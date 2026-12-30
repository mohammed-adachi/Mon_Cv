import type { Career } from "@/libs/offline/careers";
import { DownloadSimpleIcon, MagnifyingGlassIcon, PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useDialogStore } from "@/dialogs/store";
import { careerData, samplePhoto } from "@/libs/offline/career-data";
import { careers } from "@/libs/offline/careers";
import { saveCareerCopy } from "@/libs/offline/database";
import { orpc } from "@/libs/orpc/client";

const domains = [...new Set(careers.map((c) => c.domain))];
const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[-’']/g, " ");

export function CareerGallery() {
	const [domain, setDomain] = useState("");
	const [query, setQuery] = useState("");
	const [pending, setPending] = useState("");
	const lock = useRef(false);
	const navigate = useNavigate();
	const client = useQueryClient();
	const { openDialog } = useDialogStore();
	const words = normalize(query).trim().split(/\s+/);
	const filtered = careers.filter((c) => {
		const text = normalize([c.job, c.domain, c.training, ...c.skills].join(" "));
		return (!domain || domain === c.domain) && words.every((w) => text.includes(w));
	});
	async function edit(c: Career) {
		if (lock.current) return;
		lock.current = true;
		setPending(c.id);
		let id = "";
		try {
			const photo = await samplePhoto();
			id = await saveCareerCopy(c.job, careerData(c, photo));
			await client.invalidateQueries({ queryKey: orpc.resume.list.key() });
			await navigate({ to: "/builder/$resumeId", params: { resumeId: id }, hash: "content" });
		} catch (error) {
			console.error("FreeCV", error);
			toast.error(
				id
					? "Copie enregistrée dans Mes CV. Ouvrez-la depuis cet onglet."
					: "Création impossible. Vérifiez l’espace disponible et réessayez.",
			);
		} finally {
			lock.current = false;
			setPending("");
		}
	}
	return (
		<section lang="fr" dir="ltr" className="space-y-4">
			<div className="flex gap-2">
				<button
					type="button"
					className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border font-medium text-sm"
					onClick={() => openDialog("resume.create", undefined)}
				>
					<PlusIcon size={18} />
					Créer un CV
				</button>
				<button
					type="button"
					className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border font-medium text-sm"
					onClick={() => openDialog("resume.import", undefined)}
				>
					<DownloadSimpleIcon size={18} />
					Importer
				</button>
			</div>
			<div className="space-y-2">
				<h2 className="font-semibold text-xl tracking-tight">Choisir un modèle</h2>
				<label className="flex h-12 items-center gap-2 rounded-xl bg-muted px-3 focus-within:ring-2">
					<MagnifyingGlassIcon size={20} className="shrink-0 text-muted-foreground" />
					<input
						type="search"
						value={query}
						aria-label="Rechercher un métier ou une compétence"
						placeholder="Métier, domaine ou compétence"
						onChange={(e) => setQuery(e.target.value)}
						className="min-w-0 flex-1 bg-transparent text-base outline-none"
					/>
				</label>
				<select
					aria-label="Domaine"
					value={domain}
					onChange={(e) => setDomain(e.target.value)}
					className="h-12 w-full min-w-0 rounded-xl border bg-background px-3 text-base"
				>
					<option value="">Tous les domaines ({domains.length})</option>
					{domains.map((d) => (
						<option key={d} value={d}>
							{d}
						</option>
					))}
				</select>
				<p className="text-muted-foreground text-sm" aria-live="polite">
					{filtered.length} CV · « Modifier » crée une copie personnelle.
				</p>
			</div>
			{filtered.length === 0 && (
				<div className="py-5 text-center">
					<p>Aucun métier trouvé.</p>
					<button
						className="min-h-12 underline"
						type="button"
						onClick={() => {
							setDomain("");
							setQuery("");
						}}
					>
						Réinitialiser les filtres
					</button>
				</div>
			)}
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
				{filtered.map((c) => (
					<button
						key={c.id}
						type="button"
						data-career={c.id}
						aria-label={`Modifier le CV – ${c.job}`}
						disabled={!!pending}
						onClick={() => void edit(c)}
						className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-popover text-left text-popover-foreground active:opacity-75"
					>
						<span className="block w-full bg-muted p-2.5">
							<img
								alt=""
								width="280"
								height="396"
								className="w-full rounded-sm bg-white object-contain shadow-sm"
								loading="lazy"
								decoding="async"
								src={`/careers/${c.id}.webp`}
							/>
						</span>
						<span className="flex w-full flex-1 flex-col gap-1 p-3">
							<span className="text-muted-foreground text-xs leading-4">{c.domain}</span>
							<span className="mb-2 font-semibold text-sm leading-5 [overflow-wrap:anywhere]">{c.job}</span>
							<span className="mt-auto flex min-h-11 items-center justify-center gap-1 rounded-xl bg-blue-700 font-semibold text-sm text-white">
								<PencilSimpleIcon size={16} />
								{pending === c.id ? "Création…" : "Modifier"}
							</span>
						</span>
					</button>
				))}
			</div>
		</section>
	);
}
