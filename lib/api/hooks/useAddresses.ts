import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../query-keys';
import { addressService } from '../services/address.service';
import type { Address, CreateAddressPayload } from '../../types/api';

// ─── Queries ────────────────────────────────────────────────────────────────

/** Fetch all saved addresses for the current user */
export function useAddresses() {
  return useQuery<Address[]>({
    queryKey: queryKeys.addresses.list(),
    queryFn: addressService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ─── Mutations ──────────────────────────────────────────────────────────────

/** Create a new address — invalidates address list */
export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation<Address, Error, CreateAddressPayload>({
    mutationFn: (payload) => addressService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.addresses.list() });
    },
  });
}

/** Update an existing address — invalidates address list */
export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation<Address, Error, { id: string; payload: Partial<CreateAddressPayload> }>({
    mutationFn: ({ id, payload }) => addressService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.addresses.list() });
    },
  });
}

/** Delete an address — optimistic removal from cache for instant feedback */
export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string, { previousAddresses: Address[] | undefined }>({
    mutationFn: (id) => addressService.delete(id),
    onMutate: async (deletedId) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: queryKeys.addresses.list() });

      // Snapshot the previous value for rollback
      const previousAddresses = queryClient.getQueryData<Address[]>(queryKeys.addresses.list());

      // Optimistically remove the address
      queryClient.setQueryData<Address[]>(queryKeys.addresses.list(), (old) =>
        old ? old.filter((a) => a.id !== deletedId) : []
      );

      return { previousAddresses };
    },
    onError: (_err, _id, context) => {
      // Rollback on failure
      if (context?.previousAddresses) {
        queryClient.setQueryData(queryKeys.addresses.list(), context.previousAddresses);
      }
    },
    onSettled: () => {
      // Always refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.addresses.list() });
    },
  });
}
