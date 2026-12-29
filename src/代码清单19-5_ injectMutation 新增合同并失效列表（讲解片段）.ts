export class ContractsPage {
  private readonly queryClient = inject(QueryClient);

  readonly addContract = injectMutation(() => ({
    mutationFn: (dto: CreateContract) =>
      firstValueFrom(this.http.post<Contract>('/api/contracts', dto)),
    onSuccess: () => this.queryClient.invalidateQueries({ queryKey: ['contracts'] }),
  }));
}