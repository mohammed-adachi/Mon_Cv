import { cn } from "@reactive-resume/utils/style";

type Props = React.ComponentProps<"span"> & {
	variant?: "logo" | "icon";
};

export function BrandIcon({ variant = "logo", className, ...props }: Props) {
	return (
		<span className={cn("font-bold text-2xl tracking-tight", className)} {...props}>
			FreeCV
		</span>
	);
}
