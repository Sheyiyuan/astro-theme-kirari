export type ProjectStatus = "active" | "collab" | "toy" | "archive";

export interface ProjectItem {
	name: string;
	tagline: string;
	status: ProjectStatus;
	statusLabel: string;
	/** 兜底 Iconify 图标名（未配置 iconUrl 或图片加载失败时显示） */
	icon: string;
	/** 可选：项目自定义图标地址，支持外链 URL（https://...）或 public/ 下站内路径（如 /images/projects/demo.webp） */
	iconUrl?: string;
	/** 可选：自定义图标缩放模式，默认 contain（适合透明底 Logo），cover 适合方形头像/全幅图标 */
	iconFit?: "contain" | "cover";
	tags: string[];
	repo?: string;
	link?: string;
	linkLabel?: string;
	postUrl?: string;
	postLabel?: string;
}

export interface ProjectGroup {
	id: string;
	title: string;
	subtitle: string;
	icon?: string;
	items: ProjectItem[];
}

export const projectGroups: ProjectGroup[] = [
	{
		id: "featured",
		title: "精选项目",
		subtitle: "正在持续维护与迭代的代表作品",
		icon: "material-symbols:rocket-launch-outline-rounded",
		items: [
			{
				name: "astro-theme-kirari",
				tagline:
					"基于 Astro 与 Tailwind CSS 构建的现代毛玻璃风格个人博客主题，内置目录导轨、纯净背景与丝滑页面过渡。",
				status: "active",
				statusLabel: "持续维护",
				icon: "material-symbols:palette-outline",
				tags: ["Astro", "Tailwind CSS", "TypeScript"],
				repo: "https://github.com/yourusername/astro-theme-kirari",
				link: "https://example.com/",
				linkLabel: "在线预览",
			},
			{
				name: "CLI 效率助手（示例项目）",
				tagline:
					"用于自动化日常构建、文档检查与本地脚本编排的轻量命令行工具，支持零配置快速上手。",
				status: "collab",
				statusLabel: "协作共建",
				icon: "material-symbols:terminal-rounded",
				tags: ["TypeScript", "Node.js", "CLI"],
				repo: "https://github.com/yourusername/cli-assistant-demo",
			},
		],
	},
	{
		id: "experiments",
		title: "实验与小玩具",
		subtitle: "平时用来验证想法、练手新技术的开源小项目",
		icon: "material-symbols:science-outline",
		items: [
			{
				name: "Canvas 动效实验室（示例项目）",
				tagline:
					"围绕原生 HTML5 Canvas 与微交互动效打造的轻量组件集合，探索低开销的视觉反馈体验。",
				status: "toy",
				statusLabel: "实验玩具",
				icon: "material-symbols:auto-awesome-outline-rounded",
				tags: ["Canvas", "Animation", "Web"],
				repo: "https://github.com/yourusername/canvas-lab-demo",
				postUrl: "/passage/",
				postLabel: "相关文章",
			},
		],
	},
];
