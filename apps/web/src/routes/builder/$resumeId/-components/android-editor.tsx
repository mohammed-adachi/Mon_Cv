import { useLingui } from "@lingui/react";
import { EyeIcon, PaintBrushIcon, PencilSimpleIcon } from "@phosphor-icons/react";
import { Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { BuilderSidebarLeft } from "../-sidebar/left";
import { BuilderSidebarRight } from "../-sidebar/right";
import { BuilderHeader } from "./header";

export function AndroidEditor() {
	const [view, setView] = useState("preview");
	const { i18n } = useLingui();
	const language = i18n.locale.split("-")[0];
	const labels =
		language === "fr"
			? ["Contenu", "Aperçu", "Style"]
			: language === "ar"
				? ["المحتوى", "معاينة", "التصميم"]
				: ["Content", "Preview", "Style"];
	const tabs = [
		{ id: "content", label: labels[0], icon: PencilSimpleIcon },
		{ id: "preview", label: labels[1], icon: EyeIcon },
		{ id: "style", label: labels[2], icon: PaintBrushIcon },
	];

	return (
		<div className="android-editor">
			<BuilderHeader />
			<div className="android-pages">
				<div hidden={view !== "content"} className="android-form">
					<BuilderSidebarLeft />
				</div>
				<div className="android-preview" inert={view !== "preview"}>
					<Outlet />
				</div>
				<div hidden={view !== "style"} className="android-form">
					<BuilderSidebarRight />
				</div>
			</div>
			<nav>
				{tabs.map(({ id, label, icon: Icon }) => (
					<button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
						<span>
							<Icon size={22} aria-hidden />
						</span>
						{label}
					</button>
				))}
			</nav>
		</div>
	);
}
