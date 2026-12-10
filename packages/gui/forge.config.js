export default {
	packagerConfig: {
		name: "ASC Downloader",
		asar: true,
		prune: false,
		ignore: [
			/^\/node_modules/,
			/^\/out/,
			/^\/src/,
			/^\/public/,
			/^\/scripts/,
			/^\/.gitignore/,
			/^\/forge.config.js/,
			/^\/tsconfig.json/,
		],
		icon: "./build/icon.ico",
		executableName: "asc-downloader",
	},
	rebuildConfig: {},
	makers: [
		{
			name: "@electron-forge/maker-squirrel",
			// ID próprio no Windows: sem isso o instalador vira "update" do deemix_gui
			config: {
				name: "asc_downloader",
				setupExe: "ASC-Downloader-Setup.exe",
				setupIcon: "./build/icon.ico",
			},
		},
		{
			name: "@electron-forge/maker-zip",
			config: {},
		},
		{
			name: "@electron-forge/maker-deb",
			config: {
				options: {
					name: "asc-downloader",
					bin: "asc-downloader",
					productName: "ASC Downloader",
					section: "sound",
					icon: "./build/icon.ico",
					categories: ["Audio"],
				},
			},
		},
	],
	plugins: [
		{
			name: "@electron-forge/plugin-auto-unpack-natives",
			config: {},
		},
	],
};
