import { m } from "motion/react";
import { BrandIcon } from "@reactive-resume/ui/components/brand-icon";
import { Copyright } from "@/components/ui/copyright";

export function Footer() {
	return (
		<m.footer
			id="footer"
			className="p-4 pb-8 will-change-[opacity] md:p-8 md:pb-12"
			initial={{ opacity: 0 }}
			whileInView={{ opacity: 1 }}
			viewport={{ once: true }}
			transition={{ duration: 0.45 }}
		>
			<div className="flex flex-col items-center gap-4 text-center">
				<BrandIcon variant="logo" className="size-10" />
				<div>
					<h2 className="font-semibold text-lg tracking-tight">FreeCV</h2>
					<p className="max-w-xs text-muted-foreground text-sm leading-relaxed">
						Un constructeur de CV gratuit et open-source qui simplifie la création, la mise à jour et le partage de
						votre CV.
					</p>
				</div>
				<Copyright />
			</div>
		</m.footer>
	);
}
