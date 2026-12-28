import type { InferRouterInputs, RouterClient } from "@orpc/server";
import type router from "@reactive-resume/api/routers";
import { createORPCClient, ORPCError } from "@orpc/client";
import { offlineResume, serialOffline } from "./database";

type Inputs = InferRouterInputs<typeof router>;
export const offlineFlags = { disableSignups: true, disableEmailAuth: true, showSponsors: false };

async function localPhoto(file: File) {
	if (!(file instanceof File) || file.size > 10 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) {
		throw new ORPCError("BAD_REQUEST", { message: "Choisissez une image JPEG, PNG ou WebP de 10 Mo maximum." });
	}
	// Downscale locally; the saved data URL remains valid after restart and in JSON backups.
	const image = await createImageBitmap(file);
	try {
		const scale = Math.min(1, 768 / Math.max(image.width, image.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(image.width * scale));
		canvas.height = Math.max(1, Math.round(image.height * scale));
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("Canvas indisponible");
		ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
		const url = canvas.toDataURL("image/png");
		return { url, path: "embedded", contentType: "image/png" };
	} finally {
		image.close();
	}
}

export function createOfflineClient(): RouterClient<typeof router> {
	return createORPCClient({
		async call(path, input, options) {
			if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");
			return serialOffline(async () => {
				// No HTTP fallback: unimplemented server-only features fail explicitly.
				switch (path.join(".")) {
					case "flags.get":
						return offlineFlags;
					case "resume.list":
						return offlineResume.list(input as Inputs["resume"]["list"]);
					case "resume.getById":
						return offlineResume.getById(input as Inputs["resume"]["getById"]);
					case "resume.create":
						return offlineResume.create(input as Inputs["resume"]["create"]);
					case "resume.import":
						return offlineResume.import(input as Inputs["resume"]["import"]);
					case "resume.update":
						return offlineResume.update(input as Inputs["resume"]["update"]);
					case "resume.duplicate":
						return offlineResume.duplicate(input as Inputs["resume"]["duplicate"]);
					case "resume.setLocked":
						return offlineResume.setLocked(input as Inputs["resume"]["setLocked"]);
					case "resume.delete":
						return offlineResume.delete(input as Inputs["resume"]["delete"]);
					case "resume.tags.list":
						return offlineResume.tags();
					case "storage.uploadFile":
						return localPhoto(input as File);
					case "storage.deleteFile":
						return undefined; // embedded in the CV, no separate file
					case "aiProviders.list":
						return [];
					default:
						throw new ORPCError("PRECONDITION_FAILED", {
							message: `Fonctionnalité indisponible en mode hors ligne : ${path.join(".")}`,
						});
				}
			});
		},
	});
}
