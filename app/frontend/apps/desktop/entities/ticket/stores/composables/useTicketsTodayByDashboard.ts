// Copyright (C) 2012-2025 Zammad Foundation, https://zammad-foundation.org/

import { isToday } from 'date-fns'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useTicketDashboardStore } from '#desktop/entities/ticket/stores/ticketDashboard.ts'

export const useTicketsTodayByDashboard = () => {
  const store = useTicketDashboardStore()
  const { tickets } = storeToRefs(store)

  const ticketsToday = computed(() => tickets)

  return {
    ticketsToday,
    loadTickets: store.loadTickets,
  }
}
