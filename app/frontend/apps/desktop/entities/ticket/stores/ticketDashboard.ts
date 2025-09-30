// Copyright (C) 2012-2025 Zammad Foundation, https://zammad-foundation.org/

// ticketDashboard.ts
import { isToday } from 'date-fns'
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

import type { TicketById } from '#shared/entities/ticket/types.ts'

import { useTicketOverviewsStore } from '#desktop/entities/ticket/stores/ticketOverviews.ts'

export const useTicketDashboardStore = defineStore('ticketDashboard', () => {
  const ticketOverviewsStore = useTicketOverviewsStore()

  // state
  const tickets = ref<TicketById[]>([])
  const loading = ref<boolean>(true)

  // Which overview link to use on the dashboard (you can change this dynamically)
  const currentOverviewLink = ref<string>('all_open')
  // Map link -> internal overview id (the numeric/string id the store/GraphQL expects)
  const internalOverviewId = computed(() => {
    return ticketOverviewsStore.overviewsByLink?.[currentOverviewLink.value]?.id
  })

  // 1) ensure ticket handler is created as soon as we have an internal ID
  watch(
    internalOverviewId,
    (id) => {
      if (!id) return
      // This uses the existing Zammad logic to create query handler & start polling
      ticketOverviewsStore.addTicketByOverviewHandler(id)
    },
    { immediate: true },
  )

  // 2) When the handler appears (it may be asynchronous), watch its result() ref and copy nodes into our store
  let stopResultWatcher: (() => void) | null = null

  watch(
    () => ticketOverviewsStore.ticketsByOverviewHandler.get(internalOverviewId.value),
    (handlerEntry) => {
      // cleanup previous watcher
      if (stopResultWatcher) {
        stopResultWatcher()
        stopResultWatcher = null
      }

      if (!handlerEntry) {
        // handler not present yet — show loading
        tickets.value = []
        loading.value = true
        return
      }

      // handlerEntry.queryHandler.result() returns a Ref with the GraphQL result
      const resultRef = handlerEntry.queryHandler.result()

      // update loading state
      loading.value = !resultRef.value

      // watch the result for changes
      stopResultWatcher = watch(
        resultRef,
        (res) => {
          const nodes = res?.ticketsCachedByOverview?.nodes ?? []
          tickets.value = Array.isArray(nodes) ? nodes : []
          loading.value = false
        },
        { immediate: true },
      )
    },
    { immediate: true },
  )

  const ticketsToday = computed(() => tickets.value.filter((t) => isToday(new Date(t.created_at))))

  const setOverviewLink = (link: string) => {
    currentOverviewLink.value = link
  }

  return {
    tickets,
    ticketsToday,
    loading,
    setOverviewLink,
    internalOverviewId,
  }
})
