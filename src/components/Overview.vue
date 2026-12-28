<template>
  <v-container class="fixed-top-margin" :max-width="$vuetify.display.smAndDown ? '100vw' : '1440px'" style="padding: 20px;">
    <div class="mb-2">
      <div class="d-flex flex-column flex-md-row align-center justify-center mb-8 header-fixed-height">
        <v-avatar class="mr-0 mr-md-4 mb-2 mb-md-0" size="72px">
          <v-img height="72" src="/assets/projects/me.avif" />
        </v-avatar>

        <div class="text-center">
          <div class="text-body-large mb-n1">
            Projects that work with code build by
          </div>

          <h1 class="text-headline-large text-md-display-large font-weight-bold">Dennis Geldhof</h1>

          <div class="d-flex justify-center mt-2 flex-wrap">
            <a
              aria-label="LinkedIn"
              class="mr-2 mb-2"
              href="https://www.linkedin.com/in/dgeldhof/"
              rel="noopener"
              target="_blank"
            >
              <v-icon color="white" size="28">mdi-linkedin</v-icon>
            </a>

            <a
              aria-label="Stack Overflow"
              class="mr-2 mb-2"
              href="https://stackoverflow.com/users/2471080/denxorz"
              rel="noopener"
              target="_blank"
            >
              <v-icon color="white" size="28">mdi-stack-overflow</v-icon>
            </a>

            <a
              aria-label="GitHub"
              class="mb-2"
              href="https://github.com/denxorz"
              rel="noopener"
              target="_blank"
            >
              <v-icon color="white" size="28">mdi-github</v-icon>
            </a>
          </div>
        </div>
      </div>

      <div class="tag-filters">
        <button
          v-for="tag in allTags"
          :key="tag"
          :aria-pressed="selectedTags.includes(tag)"
          class="tag-chip"
          :class="{ 'is-selected': selectedTags.includes(tag) }"
          type="button"
          @click="toggleTag(tag)"
        >
          <span class="tag-mark" :class="{ 'has-logo': tagImage(tag) }">
            <img v-if="tagImage(tag)" alt="" :src="tagImage(tag)!">
            <v-icon v-else size="15">{{ tagIcon(tag) }}</v-icon>
          </span>

          <span class="tag-label">{{ tag }}</span>
        </button>
      </div>

      <p aria-live="polite" class="filter-summary">
        <span
          v-for="(part, index) in filterSummary"
          :key="index"
          :class="{ 'filter-summary-tag': part.emphasis }"
        >{{ part.text }}</span>
      </p>

      <v-row>
        <template v-if="selectedTags.includes('involves cats')">
          <v-col cols="12">
            <Cats />
          </v-col>
        </template>

        <v-col
          v-if="selectedTags.length > 0 && filteredProjects.length === 0 && !selectedTags.includes('involves cats')"
          class="text-center text-body-medium text-medium-emphasis py-8"
          cols="12"
        >
          No projects match all selected filters.
        </v-col>

        <ProjectsGrid v-else :projects="projectsWithLayout" />
      </v-row>
    </div>
  </v-container>
</template>

<script setup lang="ts">
  import { type Project, projects } from './projects-list.ts'

  //  https://greenoakms.com/garden-center/
  // https://www.naturesgreen.nl/nl/
  // https://green-roofs.co.uk/
  // https://foliagedesign.com/
  // https://growinggreenllc.com/
  // https://www.urbanplanters.co.uk/
  // https://universalfloral.com/
  // https://plantsolutions.com/

  const allTags = [
    ...new Set(projects.flatMap((p: Project) => [...(p.tags || [])])),
    'involves cats',
  ].toSorted((a: string, b: string) => {
    const isByA = a.toLowerCase().startsWith('by ')
    const isByB = b.toLowerCase().startsWith('by ')
    if (isByA && !isByB) return -1
    if (!isByA && isByB) return 1
    return a.localeCompare(b)
  })

  const tagIcons: Record<string, string> = {
    'involves cats': 'mdi-cat',
    'involves cars': 'mdi-car',
    'no green in logo': 'mdi-palette-outline',
    'on Azure Cloud': 'mdi-microsoft-azure',
    'on AWS Cloud': 'mdi-aws',
    'on premises': 'mdi-lan',
    'with dotnet C#': 'mdi-dot-net',
    'with Blazor': 'mdi-fire',
    'with WASM': 'mdi-web',
    'with Vuejs': 'mdi-vuejs',
    'not in Netherlands': 'mdi-map-marker',
    'communicates with SignalR': 'mdi-signal',
    'managing plants': 'mdi-flower',
    '(partially) underground': 'mdi-tunnel-outline',
    'has cameras': 'mdi-cctv',
    'running in greenhouse': 'mdi-greenhouse',
    'with WPF': 'mdi-list-box-outline',
    'with WinForms': 'mdi-list-box-outline',
    '24/7 operational': 'mdi-hours-24',
  }
  const defaultTagIcon = 'mdi-tag-outline'

  const tagImages: Record<string, string> = {
    'on Azure Cloud': '/assets/tag-logos/azure.png',
    'on AWS Cloud': '/assets/tag-logos/aws.png',
    'with dotnet C#': '/assets/tag-logos/signalr.png',
    'with Blazor': 'https://cdn.simpleicons.org/blazor/512BD4',
    'with WASM': 'https://cdn.simpleicons.org/webassembly/654FF0',
    'with Vuejs': 'https://cdn.simpleicons.org/vuedotjs/4FC08D',
    'with Flutter Android and iOS app': '/assets/tag-logos/flutter.png',
    'communicates with SignalR': '/assets/tag-logos/signalr.png',
    'communicates with WCF': '/assets/tag-logos/wcf.png',
    'by TKH': '/assets/tag-logos/tkh.png',
    'by Rijk Zwaan': '/assets/tag-logos/rijkzwaan.png',
    'by Supershift': '/assets/tag-logos/supershift.png',
    'by Nurtio': '/assets/tag-logos/nurtio.png',
    'by Priva': '/assets/tag-logos/priva.png',
    'by One Big Green': '/assets/tag-logos/onebiggreen.png',
    'by Sioux': '/assets/tag-logos/sioux.png',
  }

  function tagIcon (tag: string): string {
    if (tag.toLowerCase().startsWith('by ')) return 'mdi-account'
    return tagIcons[tag] ?? defaultTagIcon
  }

  function tagImage (tag: string): string | null {
    return tagImages[tag] ?? null
  }

  const selectedTags = ref<string[]>([])

  const filterSummary = computed(() => {
    const tags = selectedTags.value
    if (tags.length === 0) {
      return [{ text: 'All projects', emphasis: false }]
    }

    const parts = [{ text: 'Projects ', emphasis: false }]
    for (const [index, tag] of tags.entries()) {
      if (index > 0) {
        const last = index === tags.length - 1
        const join = last ? (tags.length > 2 ? ', and ' : ' and ') : ', '
        parts.push({ text: join, emphasis: false })
      }
      parts.push({ text: tag, emphasis: true })
    }
    return parts
  })

  function toggleTag (tag: string) {
    selectedTags.value = selectedTags.value.includes(tag)
      ? selectedTags.value.filter(selected => selected !== tag)
      : [...selectedTags.value, tag]
  }

  const filteredProjects = computed<Project[]>(() => {
    if (selectedTags.value.length === 0) {
      return projects
    }

    return projects.filter((project: Project) =>
      selectedTags.value.every(tag => project.tags?.includes(tag)),
    )
  })

  const projectsWithLayout = computed<Project[]>(() => {
    let projectsToLayout = [...filteredProjects.value]
    const layout: Project[] = []

    while (projectsToLayout.length > 0) {
      const firstBatch = projectsToLayout.slice(0, 18)
      projectsToLayout = projectsToLayout.slice(18)

      const first = firstBatch[0]!
      const mid = [firstBatch[5], firstBatch[6], firstBatch[7], firstBatch[8]].filter(
        (p): p is Project => p != null,
      )
      const tail = [firstBatch[14], firstBatch[15], firstBatch[16], firstBatch[17]].filter(
        (p): p is Project => p != null,
      )
      const batch: Project[] = [
        { ...first, halfWidth: true, big: true } as Project,
        {
          title: '',
          image: '',
          info: '',
          url: '',
          halfWidth: true,
          tags: [],
          children: firstBatch.slice(1, 5).map((c: Project) => ({ ...c, child: true })),
        },
        ...mid,
        ...(firstBatch.length > 9
          ? [{
            title: '',
            image: '',
            info: '',
            url: '',
            halfWidth: true,
            tags: [],
            children: firstBatch.slice(9, 13).map((c: Project) => ({ ...c, child: true })),
          }]
          : []),
        ...(firstBatch.length > 13 ? [{ ...firstBatch[13]!, halfWidth: true, big: true } as Project] : []),
        ...tail,
      ]
      layout.push(...batch)
    }
    return layout
  })
</script>

<style scoped>
@media (max-width: 600px) {
  .text-display-large {
    font-size: 2rem !important;
  }
  .mr-md-4 {
    margin-right: 0 !important;
  }
  .mb-md-0 {
    margin-bottom: 0 !important;
  }
  .tag-filters {
    max-width: 100vw;
  }
}
:global(body) {
  overflow-x: clip;
}
.fixed-top-margin {
  margin-top: 32px;
}
.tag-filters {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  max-width: 1040px;
  margin-inline: auto;
}
.filter-summary {
  margin: 14px auto 28px;
  max-width: 720px;
  padding-inline: 12px;
  text-align: center;
  font-size: 0.875rem;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.55);
}
.filter-summary-tag {
  color: rgba(255, 255, 255, 0.92);
  font-weight: 500;
}
.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 4px 12px 4px 4px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.03));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.9);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  transition:
    background 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.16s ease;
}
.tag-chip:hover {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.28);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.05));
  transform: translateY(-1px);
}
.tag-chip:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.75);
  outline-offset: 2px;
}
.tag-chip.is-selected {
  color: #161616;
  border-color: transparent;
  background: #f3f3f4;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.32);
  transform: none;
}
.tag-chip.is-selected:hover {
  color: #161616;
  background: #fff;
  border-color: transparent;
}
.tag-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
  flex-shrink: 0;
  overflow: hidden;
}
.tag-mark.has-logo {
  background: #fff;
}
.tag-mark img {
  width: 16px;
  height: 16px;
  object-fit: contain;
}
.tag-chip.is-selected .tag-mark {
  background: rgba(0, 0, 0, 0.07);
}
.tag-chip.is-selected .tag-mark.has-logo {
  background: #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08);
}
.tag-chip :deep(.v-icon) {
  color: currentColor;
}
</style>
