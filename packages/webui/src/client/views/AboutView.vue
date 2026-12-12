<script setup lang="ts">
import { pinia } from "@/stores";
import { useAppInfoStore } from "@/stores/appInfo";
import { useOnline } from "@/use/online";
import { postToServer } from "@/utils/api-utils";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

const appInfo = useAppInfoStore(pinia);
const { isOnline } = useOnline();
const { t } = useI18n();

const updateMsg = ref("");
const updating = ref(false);

async function updateNow() {
	updating.value = true;
	updateMsg.value = t("about.updates.updating");
	const r = await postToServer("updateNow");
	// Se deu certo o app fecha sozinho; só mostramos algo se não deu.
	if (r?.result) return;
	updating.value = false;
	updateMsg.value = t(`about.updates.updateErrors.${r?.errid || "DownloadFailed"}`);
}
</script>

<template>
	<div class="mb-8 flex flex-col items-start gap-6">
		<h1 class="text-5xl capitalize">{{ t("sidebar.about") }}</h1>

		<div
			class="inline-flex rounded-full px-4 py-2"
			:class="{ 'bg-green-500': isOnline, 'bg-red-500': !isOnline }"
		>
			<span class="uppercase-first-letter text-sm">
				{{ t(`about.appStatus.${isOnline ? "online" : "offline"}`) }}
			</span>
		</div>

		<div class="list-none pl-0">
			<p>
				{{ t("about.updates.currentWebuiVersion") }}:
				{{ appInfo.webuiVersion || t("about.updates.versionNotAvailable") }}
			</p>
			<p v-if="appInfo.guiVersion">
				{{ t("about.updates.currentGuiVersion") }}:
				{{ appInfo.guiVersion || t("about.updates.versionNotAvailable") }}
			</p>
			<p>{{ t("about.updates.deemixVersion") }}: {{ appInfo.deemixVersion }}</p>
		</div>

		<div v-if="appInfo.updateAvailable && appInfo.guiVersion" class="flex flex-col items-start gap-2">
			<p>{{ t("about.updates.updateAvailable", { version: appInfo.latestVersion }) }}</p>
			<button class="btn btn-primary" :disabled="updating" @click="updateNow">
				{{ t("about.updates.updateNow") }}
			</button>
			<p v-if="updateMsg">{{ updateMsg }}</p>
		</div>

		<div>
			<h2 class="text-3xl">{{ t("about.titles.credits") }}</h2>
			<p class="mt-4 leading-6">{{ t("about.credits") }}</p>
		</div>

		<h2 class="text-3xl leading-10">{{ t("about.titles.license") }}</h2>
		<p>
			<a
				rel="license"
				href="https://www.gnu.org/licenses/gpl-3.0.en.html"
				target="_blank"
			>
				<img
					alt="GNU General Public License"
					style="border-width: 0"
					src="https://www.gnu.org/graphics/gplv3-127x51.png"
				/>
			</a>
		</p>
		<i18n-t keypath="about.licencedUnder.text" tag="p">
			<template #gpl3>
				<a
					rel="license"
					href="https://www.gnu.org/licenses/gpl-3.0.en.html"
					target="_blank"
					>{{ t("about.licencedUnder.gpl3") }}</a
				>
			</template>
		</i18n-t>
	</div>
</template>

<style scoped>
ul {
	@apply pl-4;
}

ul li {
	@apply leading-6;
}

:link {
	text-decoration: none;
}
</style>
