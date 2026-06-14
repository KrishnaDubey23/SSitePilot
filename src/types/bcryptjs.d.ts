declare module "bcryptjs" {
  export function hash(
    password: string,
    saltOrRounds: string | number,
  ): Promise<string>;

  export function compare(
    password: string,
    passwordHash: string,
  ): Promise<boolean>;

  const bcrypt: {
    hash: typeof hash;
    compare: typeof compare;
  };

  export default bcrypt;
}
