import type { Career } from "./careers";
import { defaultResumeData } from "@reactive-resume/schema/resume/default";
import { generateId } from "@reactive-resume/utils/string";

// A self-contained portrait survives a JSON export and a later offline import.
export async function samplePhoto() {
	const response = await fetch("/photos/sample-picture.jpg");
	if (!response.ok) throw new Error("Photo indisponible");
	const file = await response.blob();
	return new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () =>
			typeof reader.result === "string" && reader.result.startsWith("data:image/jpeg;base64,")
				? resolve(reader.result)
				: reject(new Error("Photo invalide"));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(new Blob([file], { type: "image/jpeg" }));
	});
}

// Vertical spacing for the French A4 examples only. Keep the body at 10 pt.
type Spacing = [marginY: number, gapY: number, lineHeight: number, headingSize: number];
const spacing: Record<Career["template"], Spacing> = {
	ditgar: [15, 7, 1.5, 14],
	azurill: [17, 7, 1.5, 14],
	pikachu: [18, 8, 1.5, 14],
	kakuna: [7, 2, 1.17, 12],
	lapras: [18, 6, 1.4, 14],
	chikorita: [22, 8, 1.5, 14],
	bronzor: [14, 4, 1.32, 14],
	gengar: [14, 7, 1.5, 14],
	meowth: [10, 4, 1.32, 13],
	scizor: [8, 3, 1.25, 12],
	rhyhorn: [9, 3, 1.3, 13],
	ditto: [23, 8, 1.5, 14],
	onyx: [10, 3, 1.3, 13],
	leafish: [21, 8, 1.5, 14],
	glalie: [15, 7, 1.5, 14],
};
export function careerData(c: Career, photo: string) {
	const data = structuredClone(defaultResumeData);
	const location = `${c.city}, Maroc`;
	const common = () => ({ id: generateId(), hidden: false, website: { url: "", label: "", inlineLink: false } });
	Object.assign(data.basics, {
		name: "Hamza Smouni",
		headline: c.job,
		email: "hamza.smouni@example.com",
		phone: "+212 6 XX XX XX XX",
		location,
	});
	data.picture.url = photo;
	data.picture.hidden = false;
	data.picture.size = 68;
	data.summary.title = "Profil";
	data.summary.content = `<p>${c.profile}</p>`;
	const { experience, education, skills, languages, projects, certifications, volunteer, references, publications } =
		data.sections;
	if (c.template !== "bronzor") experience.title = "Expérience professionnelle";
	experience.items = [
		{
			...common(),
			company: c.company,
			position: c.job,
			period: "2023 – Aujourd’hui",
			location,
			roles: [],
			description: `<ul><li>${c.task}</li><li>${c.second}</li><li>${c.achievement}</li></ul>`,
		},
		{
			...common(),
			company: c.previousCompany,
			position: c.previousRole,
			period: "2022 – 2023",
			location,
			roles: [],
			description: `<p>${c.mission}</p>`,
		},
	];
	education.items = [
		{
			...common(),
			school: `Institut de formation de ${c.city}`,
			degree: "Diplôme",
			area: c.training,
			location,
			period: "2020 – 2023",
			grade: "Mention Bien",
			description: `<p>${c.thesis}</p>`,
		},
	];
	if (c.workshop)
		education.items.unshift({
			...common(),
			school: c.issuer,
			degree: "Atelier",
			area: c.workshop.title,
			location: c.city,
			period: "2025",
			grade: "",
			description: `<p>${c.workshop.outcome}</p>`,
		});
	projects.items = [{ ...common(), name: c.project, period: "2025", description: `<p>${c.result}</p>` }];
	skills.items = c.skills.map((name, i) => ({
		name,
		id: generateId(),
		hidden: false,
		icon: "check",
		iconColor: "",
		keywords: c.keywords[i] ?? [],
		level: i === 0 ? 5 : 4,
		proficiency: "",
	}));
	languages.items = [
		{ language: "Arabe", level: 5, fluency: "Langue maternelle" },
		{ language: "Français", level: 4, fluency: "Courant" },
		{ language: "Anglais", level: 3, fluency: "Intermédiaire" },
	].map((item) => ({ ...item, id: generateId(), hidden: false }));
	certifications.items = [{ ...common(), title: c.certificate, issuer: c.issuer, date: "2024", description: "" }];
	if (c.secondProject)
		projects.items.push({
			...common(),
			name: c.secondProject.name,
			period: "2024",
			description: `<p>${c.secondProject.result}</p>`,
		});
	if (c.secondCertificate)
		certifications.items.push({
			...common(),
			title: c.secondCertificate,
			issuer: c.issuer,
			date: "2023",
			description: "",
		});
	volunteer.title = "Bénévolat";
	volunteer.items = [
		{
			...common(),
			organization: c.organization,
			period: "2024 – 2025",
			location: c.city,
			description: `<p>${c.service}</p>`,
		},
	];
	references.items = [
		{ ...common(), name: "Coordonnées sur demande", position: c.previousCompany, phone: "", description: "" },
	];
	const main = ["summary", "experience", "education", "projects", "volunteer"];
	const sidebar = ["skills", "certifications", "languages", "references", "profiles", "awards", "interests"];
	if (c.topic === "Publications") {
		publications.items = [
			{
				...common(),
				title: c.detail,
				publisher: c.company,
				date: "2025",
				description: c.publicationNote ? `<p>${c.publicationNote}</p>` : "",
			},
		];
		main.push("publications");
	} else {
		const id = generateId();
		data.customSections.push({
			id,
			type: "summary",
			title: c.topic,
			icon: "article",
			hidden: false,
			columns: 1,
			items: [{ id: generateId(), hidden: false, content: `<p>${c.detail}</p>` }],
		});
		main.push(id);
		sidebar.push("publications");
	}
	data.metadata.template = c.template;
	data.metadata.page.locale = "fr-FR";
	data.metadata.design.colors.primary = c.color;
	const wide = ["bronzor", "kakuna", "lapras", "meowth", "onyx", "rhyhorn", "scizor"].includes(c.template);
	if (wide) {
		skills.columns = 2;
		languages.columns = 3;
		main.splice(3, 0, "skills", "certifications");
		main.push(...sidebar.filter((key) => key !== "skills" && key !== "certifications"));
		sidebar.length = 0;
	}
	const [marginY, gapY, lineHeight, headingSize] = spacing[c.template];
	Object.assign(data.metadata.page, { marginY, gapY });
	data.metadata.typography.body.lineHeight = lineHeight;
	data.metadata.typography.heading.fontSize = headingSize;
	data.metadata.layout.pages = [{ fullWidth: wide, main, sidebar }];
	return data;
}
