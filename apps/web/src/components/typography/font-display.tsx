import { cn } from "@reactive-resume/utils/style";

interface FontDisplayProps {
	family: string;
	label: string;
	type: "standard" | "web";
	url?: string;
}

export function FontDisplay({ family, label, type: _type, url: _url }: FontDisplayProps) {
	return (
		<div className="inline-flex items-baseline gap-2">
			<span className={cn("opacity-100", "transition-opacity duration-200 ease-in")}>{label}</span>
			{label !== family && <span className="text-muted-foreground text-xs">{family}</span>}
		</div>
	);
}
