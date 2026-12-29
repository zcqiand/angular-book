readonly addContract = injectMutation(() => ({
  mutationFn: (dto: CreateContract) =>
    firstValueFrom(this.http.post<Contract>('/api/contracts', dto)),
  onMutate: async (dto: CreateContract) => {
    await this.queryClient.cancelQueries({ queryKey: ['contracts'] });
    const previous = this.queryClient.getQueryData<Contract[]>(['contracts']);
    const optimistic: Contract = { id: Date.now(), ...dto }; // 乐观条目补临时 id：Contract.id 必填，回滚与失效重取后由服务端真值覆盖
    this.queryClient.setQueryData<Contract[]>(['contracts'], (old: Contract[] | undefined) =>
      old ? [...old, optimistic] : [optimistic],
    );
    return { previous };
  },
  onError: (_err: unknown, _dto: CreateContract, ctx: { previous?: Contract[] } | undefined) =>
    this.queryClient.setQueryData(['contracts'], ctx?.previous ?? []),
  onSettled: () => this.queryClient.invalidateQueries({ queryKey: ['contracts'] }),
}));