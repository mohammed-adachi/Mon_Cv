import { cn } from "@reactive-resume/utils/style";

type Props = React.ComponentProps<"div">;

export function Copyright({ className, ...props }: Props) {
	return (
		<div className={cn("text-muted-foreground/80 text-xs leading-relaxed", className)} {...props}>
			<p>MonCV v{__APP_VERSION__}</p>
			<p>Contact : 0696483999</p>
		</div>
	);
}
