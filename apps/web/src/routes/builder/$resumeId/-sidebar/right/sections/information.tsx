import { Trans } from "@lingui/react/macro";
import { HandHeartIcon } from "@phosphor-icons/react";
import { Button } from "@reactive-resume/ui/components/button";
import { SectionBase } from "../shared/section-base";

export function InformationSectionBuilder() {
	return (
		<SectionBase type="information" className="space-y-4">
			<div className="space-y-2 rounded-md border bg-sky-600 p-5 text-white dark:bg-sky-700">
				<h4 className="font-medium tracking-tight">
					<Trans>Support the app by doing what you can!</Trans>
				</h4>

				<div className="space-y-2 text-xs leading-normal">
					<Trans>
						<p>
							Thank you for using FreeCV! This app is a labor of love, created mostly in my spare time, with wonderful
							support from open-source contributors around the world.
						</p>
						<p>
							If FreeCV has been helpful to you, and you'd like to help keep it free and open for everyone, please
							consider making a donation. Every little bit is appreciated!
						</p>
					</Trans>
				</div>

				<Button size="sm" variant="default" nativeButton={false} className="mt-2 whitespace-normal px-4! text-xs">
					<HandHeartIcon />
					<span className="truncate">
						<Trans>Support FreeCV</Trans>
					</span>
				</Button>
			</div>

			<div className="flex flex-wrap gap-0.5">
				<Button size="sm" variant="link" className="text-xs" nativeButton={false}>
					<Trans>Documentation</Trans>
				</Button>

				<Button size="sm" variant="link" className="text-xs" nativeButton={false}>
					<Trans>Source Code</Trans>
				</Button>

				<Button size="sm" variant="link" className="text-xs" nativeButton={false}>
					<Trans>Report a Bug</Trans>
				</Button>

				<Button size="sm" variant="link" className="text-xs" nativeButton={false}>
					<Trans>Translations</Trans>
				</Button>

				<Button size="sm" variant="link" className="text-xs" nativeButton={false}>
					<Trans>Sponsors</Trans>
				</Button>
			</div>
		</SectionBase>
	);
}
