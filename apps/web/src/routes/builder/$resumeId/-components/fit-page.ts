import type { ReactZoomPanPinchRef } from "react-zoom-pan-pinch";

export function fitPage({ instance, setTransform }: ReactZoomPanPinchRef) {
	const wrapper = instance.wrapperComponent;
	const page = wrapper?.querySelector("figure");
	if (!wrapper || !page?.offsetWidth || !page.offsetHeight) return;
	const width = wrapper.clientWidth;
	const height = wrapper.clientHeight;
	const scale = Math.max(0.1, Math.min((width - 24) / page.offsetWidth, (height - 16) / page.offsetHeight, 1));
	setTransform((width - page.offsetWidth * scale) / 2, (height - page.offsetHeight * scale) / 2, scale, 0);
}
