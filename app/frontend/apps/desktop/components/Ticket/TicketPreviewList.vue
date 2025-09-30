<!-- Copyright (C) 2012-2025 Zammad Foundation, https://zammad-foundation.org/ -->

<script setup lang="ts">
import { computed, defineProps } from 'vue'

import CommonLink from '#shared/components/CommonLink/CommonLink.vue'
import type { TicketById } from '#shared/entities/ticket/types.ts'

import CommonTicketStateIndicator from '#desktop/components/CommonTicketStateIndicator/CommonTicketStateIndicator.vue'

const props = defineProps<{
  tickets: TicketById[]
}>()

const ticketCount = computed(() => props.tickets.length)
</script>

<template>
    <h2 class="text-lg font-bold mb-2">Todays Tickets ({{ ticketCount }})</h2>

    <div>
      <CommonLink
        v-for="ticket in props.tickets"
        :key="ticket.id"
        class="grid grid-cols-10 gap-4 p-3 border-b border-gray-200 hover:bg-gray-50 items-center group"
        :link="`ticket/${ticket.internalId}`"
      >
        <CommonTicketStateIndicator
          class="ltr:mr-1.5 rtl:ml-1.5"
          :color-code="ticket.colorCode"
          :label="ticket.state.name"
        />
        <span class="font-semibold col-span-5">{{ ticket.title }}</span>
        <span class="text-sm col-span-2 text-white group-hover:text-gray-600">
          Created by: {{ ticket.createdBy.fullname }}
        </span>
        <span class="text-sm col-span-2 text-white group-hover:text-gray-600">
          Created at: {{ new Date(ticket.createdAt).toLocaleTimeString() }}
        </span>
      </CommonLink>
    </div>
    <div v-if="ticketCount === 0" class="text-white mt-2">No tickets to display.</div>
</template>
