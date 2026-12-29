import { t } from "@lingui/core/macro";
import { FloppyDiskIcon } from "@phosphor-icons/react";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Suspense, useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper, useControls } from "react-zoom-pan-pinch";
import { toast } from "sonner";
import { LoadingScreen } from "@/components/layout/loading-screen";
import { ResumePreview } from "@/features/resume/preview/preview";
import { isOfflineMode } from "@/libs/is-tauri";
import { BuilderDock } from "./dock";
import { fitPage } from "./fit-page";
import { DEFAULT_BUILDER_PREVIEW_PAGE_LAYOUT, getNextBuilderPreviewPageLayout } from "./page-layout";

export function PreviewPage() {
	const [pageLayout, setPageLayout] = useState(DEFAULT_BUILDER_PREVIEW_PAGE_LAYOUT);

	useHotkey("Mod+S", () => {
		toast.info(t`Your changes are saved automatically.`, { id: "auto-save", icon: <FloppyDiskIcon /> });
	});

	return (
		<Suspense fallback={<LoadingScreen />}>
			<div className="fixed inset-0">
				<TransformWrapper
					centerOnInit={!isOfflineMode()}
					maxScale={5}
					minScale={isOfflineMode() ? 0.1 : 0.5}
					initialScale={0.75}
					limitToBounds={false}
					wheel={{ step: 0.001 }}
				>
					<TransformComponent wrapperClass="h-full! w-full!">
						<ResumePreview showPageNumbers pageLayout={pageLayout} />
					</TransformComponent>

					{isOfflineMode() && <FitAndroidPage />}
					<BuilderDock
						pageLayout={pageLayout}
						onTogglePageLayout={() => {
							setPageLayout((current) => getNextBuilderPreviewPageLayout(current));
						}}
					/>
				</TransformWrapper>
			</div>
		</Suspense>
	);
}

function FitAndroidPage() {
	const controls = useControls();
	const lastSize = useRef("");
	useEffect(() => {
		const wrapper = controls.instance.wrapperComponent;
		if (!wrapper) return;
		const fit = () => {
			const page = wrapper.querySelector("figure");
			if (!page?.offsetWidth || !page.offsetHeight) return;
			const size = [wrapper.clientWidth, wrapper.clientHeight, page.offsetWidth, page.offsetHeight].join("/");
			if (lastSize.current === size) return;
			lastSize.current = size;
			fitPage(controls);
		};
		const resize = new ResizeObserver(fit);
		resize.observe(wrapper);
		const trackPage = () => {
			resize.disconnect();
			resize.observe(wrapper);
			const page = wrapper.querySelector("figure");
			if (page) resize.observe(page);
			fit();
		};
		const changes = new MutationObserver(trackPage);
		changes.observe(wrapper, { childList: true, subtree: true });
		trackPage();
		return () => {
			changes.disconnect();
			resize.disconnect();
		};
	}, [controls]);
	return null;
}
