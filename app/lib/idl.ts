export const IDL = {
  address: "A3aqfhoaobGVDf8Cg5t4NsVxRb4Bj4kT1psQJ7SXxBZy",
  metadata: { name: "rwa_platform", version: "0.1.0", spec: "0.1.0" },
  instructions: [
    {
      name: "initialize_asset",
      discriminator: [214,153,49,248,95,248,208,179],
      accounts: [
        { name: "authority", writable: true, signer: true },
        { name: "mint", writable: true, signer: true },
        { name: "asset", writable: true },
        { name: "vault", writable: true },
        { name: "token_program", address: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" },
        { name: "associated_token_program", address: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL" },
        { name: "system_program", address: "11111111111111111111111111111111" },
        { name: "rent", address: "SysvarRent111111111111111111111111111111111" }
      ],
      args: [
        { name: "asset_name", type: "string" },
        { name: "asset_uri", type: "string" },
        { name: "total_fractions", type: "u64" },
        { name: "price_per_token", type: "u64" },
        { name: "initial_valuation", type: "u64" }
      ]
    },
    {
      name: "buy_tokens",
      discriminator: [189,21,230,133,247,2,110,42],
      accounts: [
        { name: "buyer", writable: true, signer: true },
        { name: "authority", writable: true },
        { name: "asset", writable: true },
        { name: "vault", writable: true },
        { name: "buyer_token_account", writable: true },
        { name: "token_program", address: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" },
        { name: "system_program", address: "11111111111111111111111111111111" }
      ],
      args: [{ name: "amount", type: "u64" }]
    },
    {
      name: "transfer_tokens",
      discriminator: [54,180,238,175,74,85,126,188],
      accounts: [
        { name: "owner", signer: true },
        { name: "from_token_account", writable: true },
        { name: "to_token_account", writable: true },
        { name: "token_program", address: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" }
      ],
      args: [{ name: "amount", type: "u64" }]
    },
    {
      name: "update_valuation",
      discriminator: [105,81,196,143,225,180,74,180],
      accounts: [
        { name: "authority", signer: true },
        { name: "asset", writable: true }
      ],
      args: [{ name: "new_valuation", type: "u64" }]
    }
  ],
  accounts: [
    { name: "AssetState", discriminator: [233,229,132,170,169,225,98,171] }
  ],
  errors: [
    { code: 6000, name: "InvalidAmount", msg: "Amount must be greater than zero" },
    { code: 6001, name: "InvalidPrice", msg: "Price must be greater than zero" },
    { code: 6002, name: "InsufficientSupply", msg: "Not enough tokens in vault" },
    { code: 6003, name: "MathOverflow", msg: "Arithmetic overflow" }
  ],
  types: [
    {
      name: "AssetState",
      type: {
        kind: "struct",
        fields: [
          { name: "authority", type: "pubkey" },
          { name: "mint", type: "pubkey" },
          { name: "total_fractions", type: "u64" },
          { name: "remaining_supply", type: "u64" },
          { name: "price_per_token", type: "u64" },
          { name: "valuation", type: "u64" },
          { name: "bump", type: "u8" },
          { name: "vault_bump", type: "u8" },
          { name: "asset_name", type: "string" },
          { name: "asset_uri", type: "string" }
        ]
      }
    }
  ]
} as const;