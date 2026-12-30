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
	data.summary.content = `<p>${c.profile}</p>`;
	const { experience, education, skills, languages, projects } = data.sections;
	experience.items = [
		{
			...common(),
			company: c.company,
			position: c.job,
			period: "2023 – Aujourd’hui",
			location,
			roles: [],
			description: `<ul><li>${c.task}</li><li>${c.second}</li></ul>`,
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
			description: "",
		},
	];
	projects.items = [{ ...common(), name: c.project, period: "2025", description: `<p>${c.result}</p>` }];
	skills.items = c.skills.map((name, i) => ({
		name,
		id: generateId(),
		hidden: false,
		icon: "check",
		iconColor: "",
		keywords: [],
		level: i === 0 ? 5 : 4,
		proficiency: "",
	}));
	languages.items = [
		{ language: "Arabe", level: 5, fluency: "Langue maternelle" },
		{ language: "Français", level: 4, fluency: "Courant" },
		{ language: "Anglais", level: 3, fluency: "Intermédiaire" },
	].map((item) => ({ ...item, id: generateId(), hidden: false }));
	data.metadata.template = c.template;
	data.metadata.page.locale = "fr-FR";
	data.metadata.design.colors.primary = c.color;
	data.metadata.layout.pages = [
		{
			fullWidth: false,
			main: ["summary", "experience", "projects", "education", "volunteer", "references"],
			sidebar: ["skills", "languages", "profiles", "certifications", "awards", "interests", "publications"],
		},
	];
	return data;
}
