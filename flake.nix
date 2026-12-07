{
  description = "Recipe Oz — Australian supermarket recipe app (Rust Axum, SolidJS, CNPG)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    rust-overlay = {
      url = "github:oxalica/rust-overlay";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = { self, nixpkgs, flake-utils, rust-overlay }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        overlays = [ (import rust-overlay) ];
        pkgs = import nixpkgs {
          inherit system overlays;
        };
        rustToolchain = pkgs.rust-bin.stable.latest.default.override {
          extensions = [ "rust-src" "rust-analyzer" "clippy" "rustfmt" ];
        };
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            rustToolchain
            sqlx-cli
            nodejs_22
            pnpm
            bun
            postgresql_18
            pkg-config
            openssl
            kubectl
            kustomize
          ];

          shellHook = ''
            export RUST_LOG="''${RUST_LOG:-info}"
          '';
        };
      }
    );
}
