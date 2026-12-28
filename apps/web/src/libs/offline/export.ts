import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import { downloadWithAnchor } from "@reactive-resume/utils/file";
import { isOfflineMode } from "../is-tauri";

export async function saveResumeFile(blob: Blob, filename: string) {
	if (!isOfflineMode()) {
		downloadWithAnchor(blob, filename);
		return;
	}
	const extension = filename.split(".").pop() || "json";
	const destination = await save({
		defaultPath: filename,
		filters: [{ name: extension.toUpperCase(), extensions: [extension] }],
	});
	if (destination === null) return;
	await writeFile(destination, new Uint8Array(await blob.arrayBuffer()));
}
