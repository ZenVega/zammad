<!-- Copyright (C) 2012-2025 Zammad Foundation, https://zammad-foundation.org/ -->

<script setup lang="ts">
import { computed, onMounted } from 'vue'

import LayoutMain from '#desktop/components/layout/LayoutMain.vue'
import TicketPreviewList from '#desktop/components/Ticket/TicketPreviewList.vue'
import { useTicketOverviewsStore } from '#desktop/entities/ticket/stores/ticketOverviews.ts'

// Include entire Overview store -> inspect state in devtools
// Crashes during rendering ->  get access to overviewHandlerReady
const ticketOverviewsStore = useTicketOverviewsStore()

// Get overview ID
const overviewId = computed(() => ticketOverviewsStore.overviewsByLink['all_open']?.id)
onMounted(() => {
  if (overviewId.value) {
    ticketOverviewsStore.addTicketByOverviewHandler(overviewId.value)
  }
})

// Conditionally render when the overviewHandler is ready
const overviewHandlerReady = computed(() => {
  return overviewId.value && ticketOverviewsStore.ticketsByOverviewHandler.has(overviewId.value)
})

// Return an array in every case to prevent crashes
const tickets = computed(() => {
  if (!overviewHandlerReady.value) return []
  const handler = ticketOverviewsStore.ticketsByOverviewHandler.get(overviewId.value)
  return (
    handler?.queryHandler.result().value?.ticketsCachedByOverview?.edges?.map((e) => e.node) ?? []
  )
})

//TODO: This logic should move into the dashboards composables
const ticketsToday = computed(() => {
  if (!overviewHandlerReady.value) return []
  const today = new Date()
  return tickets.value.filter((ticket) => {
    const created = new Date(ticket.createdAt)
    return (
      created.getDate() === today.getDate() &&
      created.getMonth() === today.getMonth() &&
      created.getFullYear() === today.getFullYear()
    )
  })
})
</script>

<template>
  <LayoutMain>
    <!--TODO: The Widget might include more than just the tickets. There might be a <Widget> component as well-->
    <TicketPreviewList v-if="overviewHandlerReady && tickets" :tickets="ticketsToday" />
    <p v-else>Loading tickets…</p>
  </LayoutMain>
</template>
