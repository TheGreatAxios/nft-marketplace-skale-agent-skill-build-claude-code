// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/SkaleNFT.sol";

contract DeployScript is Script {
    // SKALE Base Sepolia Testnet
    // RPC: https://rpc.sepolia-base.skale.network
    // Chain ID: 10202163732207241

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);

        // Deploy SkaleNFT contract
        SkaleNFT nft = new SkaleNFT(
            "SKALE NFT Marketplace",  // name
            "SKALENFT",               // symbol
            "https://api.example.com/metadata/" // baseURI
        );

        vm.stopBroadcast();

        console.log("SkaleNFT deployed to:");
        console.logAddress(address(nft));
    }
}
