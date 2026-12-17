// Sarraff ERC-20 template — minimal standard token deployed by the
// Minting page. Compiled with solc 0.8.26+commit.8a97fa7a.Emscripten.clang (optimizer 200 runs).
// The full Solidity source is embedded below for transparency: the deployed
// bytecode is exactly the compilation of this source, so anyone can verify
// the contract on a block explorer against it.
//
// Behaviour: ERC-20 transfer/approve/transferFrom, initial supply minted
// to the deployer in the constructor, optional owner-only mint() and
// holder burn() chosen at deploy time. No fees, no pauses, no hidden
// privileges beyond the documented owner mint (when enabled).

export const ERC20_TEMPLATE_SOURCE = "// SPDX-License-Identifier: MIT\npragma solidity ^0.8.26;\n\n/// @title SarraffToken — minimal standard ERC-20 template\n/// @notice Deployed from the Sarraff Minting page. The deployer chooses the\n/// parameters once; they are immutable after deployment. The initial supply\n/// is minted to the deployer in the constructor. Optional owner minting and\n/// holder burning are enabled only when the deployer selects them.\ncontract SarraffToken {\n    string public name;\n    string public symbol;\n    uint8 public immutable decimals;\n    uint256 public totalSupply;\n\n    address public owner;\n    bool public immutable mintable;\n    bool public immutable burnable;\n\n    mapping(address => uint256) public balanceOf;\n    mapping(address => mapping(address => uint256)) public allowance;\n\n    event Transfer(address indexed from, address indexed to, uint256 value);\n    event Approval(address indexed owner, address indexed spender, uint256 value);\n    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);\n\n    modifier onlyOwner() {\n        require(msg.sender == owner, \"not owner\");\n        _;\n    }\n\n    /// @param initialSupply_ Initial supply in base units (already scaled by decimals).\n    constructor(\n        string memory name_,\n        string memory symbol_,\n        uint8 decimals_,\n        uint256 initialSupply_,\n        bool mintable_,\n        bool burnable_\n    ) {\n        name = name_;\n        symbol = symbol_;\n        decimals = decimals_;\n        mintable = mintable_;\n        burnable = burnable_;\n        owner = msg.sender;\n        emit OwnershipTransferred(address(0), msg.sender);\n        if (initialSupply_ > 0) {\n            _mint(msg.sender, initialSupply_);\n        }\n    }\n\n    function transfer(address to, uint256 value) external returns (bool) {\n        _transfer(msg.sender, to, value);\n        return true;\n    }\n\n    function approve(address spender, uint256 value) external returns (bool) {\n        require(spender != address(0), \"approve zero address\");\n        allowance[msg.sender][spender] = value;\n        emit Approval(msg.sender, spender, value);\n        return true;\n    }\n\n    function transferFrom(address from, address to, uint256 value) external returns (bool) {\n        uint256 allowed = allowance[from][msg.sender];\n        require(allowed >= value, \"allowance exceeded\");\n        if (allowed != type(uint256).max) {\n            allowance[from][msg.sender] = allowed - value;\n        }\n        _transfer(from, to, value);\n        return true;\n    }\n\n    /// @notice Create new tokens. Only the owner, only when mintable was enabled.\n    function mint(address to, uint256 value) external onlyOwner {\n        require(mintable, \"minting disabled\");\n        _mint(to, value);\n    }\n\n    /// @notice Destroy the caller's own tokens. Only when burnable was enabled.\n    function burn(uint256 value) external {\n        require(burnable, \"burning disabled\");\n        uint256 bal = balanceOf[msg.sender];\n        require(bal >= value, \"insufficient balance\");\n        balanceOf[msg.sender] = bal - value;\n        totalSupply -= value;\n        emit Transfer(msg.sender, address(0), value);\n    }\n\n    function transferOwnership(address newOwner) external onlyOwner {\n        require(newOwner != address(0), \"zero address\");\n        emit OwnershipTransferred(owner, newOwner);\n        owner = newOwner;\n    }\n\n    function renounceOwnership() external onlyOwner {\n        emit OwnershipTransferred(owner, address(0));\n        owner = address(0);\n    }\n\n    function _transfer(address from, address to, uint256 value) internal {\n        require(to != address(0), \"transfer to zero address\");\n        uint256 bal = balanceOf[from];\n        require(bal >= value, \"insufficient balance\");\n        balanceOf[from] = bal - value;\n        balanceOf[to] += value;\n        emit Transfer(from, to, value);\n    }\n\n    function _mint(address to, uint256 value) internal {\n        require(to != address(0), \"mint to zero address\");\n        totalSupply += value;\n        balanceOf[to] += value;\n        emit Transfer(address(0), to, value);\n    }\n}\n";

export const ERC20_TEMPLATE_ABI = [
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "name_",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "symbol_",
        "type": "string"
      },
      {
        "internalType": "uint8",
        "name": "decimals_",
        "type": "uint8"
      },
      {
        "internalType": "uint256",
        "name": "initialSupply_",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "mintable_",
        "type": "bool"
      },
      {
        "internalType": "bool",
        "name": "burnable_",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "spender",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "allowance",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "spender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "balanceOf",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "burn",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "burnable",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "",
        "type": "uint8"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "mint",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "mintable",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "transfer",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "transferFrom",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

export const ERC20_TEMPLATE_BYTECODE = '0x60e060405234801561000f575f80fd5b5060405161105938038061105983398101604081905261002e91610245565b5f610039878261036e565b506001610046868261036e565b5060ff841660805281151560a05280151560c052600380546001600160a01b031916339081179091556040515f907f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e0908290a382156100a9576100a933846100b4565b50505050505061044d565b6001600160a01b03821661010e5760405162461bcd60e51b815260206004820152601460248201527f6d696e7420746f207a65726f2061646472657373000000000000000000000000604482015260640160405180910390fd5b8060025f82825461011f9190610428565b90915550506001600160a01b0382165f908152600460205260408120805483929061014b908490610428565b90915550506040518181526001600160a01b038316905f907fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef9060200160405180910390a35050565b634e487b7160e01b5f52604160045260245ffd5b5f82601f8301126101b7575f80fd5b81516001600160401b038111156101d0576101d0610194565b604051601f8201601f19908116603f011681016001600160401b03811182821017156101fe576101fe610194565b604052818152838201602001851015610215575f80fd5b8160208501602083015e5f918101602001919091529392505050565b80518015158114610240575f80fd5b919050565b5f805f805f8060c0878903121561025a575f80fd5b86516001600160401b0381111561026f575f80fd5b61027b89828a016101a8565b602089015190975090506001600160401b03811115610298575f80fd5b6102a489828a016101a8565b955050604087015160ff811681146102ba575f80fd5b606088015190945092506102d060808801610231565b91506102de60a08801610231565b90509295509295509295565b600181811c908216806102fe57607f821691505b60208210810361031c57634e487b7160e01b5f52602260045260245ffd5b50919050565b601f82111561036957805f5260205f20601f840160051c810160208510156103475750805b601f840160051c820191505b81811015610366575f8155600101610353565b50505b505050565b81516001600160401b0381111561038757610387610194565b61039b8161039584546102ea565b84610322565b6020601f8211600181146103cd575f83156103b65750848201515b5f19600385901b1c1916600184901b178455610366565b5f84815260208120601f198516915b828110156103fc57878501518255602094850194600190920191016103dc565b508482101561041957868401515f19600387901b60f8161c191681555b50505050600190811b01905550565b8082018082111561044757634e487b7160e01b5f52601160045260245ffd5b92915050565b60805160a05160c051610bd46104855f395f8181610251015261055301525f81816101d001526104e501525f61016f0152610bd45ff3fe608060405234801561000f575f80fd5b50600436106100fb575f3560e01c806370a0823111610093578063a07c7ce411610063578063a07c7ce41461024c578063a9059cbb14610273578063dd62ed3e14610286578063f2fde38b146102b0575f80fd5b806370a08231146101f2578063715018a6146102115780638da5cb5b1461021957806395d89b4114610244575f80fd5b8063313ce567116100ce578063313ce5671461016a57806340c10f19146101a357806342966c68146101b85780634bf365df146101cb575f80fd5b806306fdde03146100ff578063095ea7b31461011d57806318160ddd1461014057806323b872dd14610157575b5f80fd5b6101076102c3565b60405161011491906109ef565b60405180910390f35b61013061012b366004610a3f565b61034e565b6040519015158152602001610114565b61014960025481565b604051908152602001610114565b610130610165366004610a67565b610405565b6101917f000000000000000000000000000000000000000000000000000000000000000081565b60405160ff9091168152602001610114565b6101b66101b1366004610a3f565b6104b9565b005b6101b66101c6366004610aa1565b610551565b6101307f000000000000000000000000000000000000000000000000000000000000000081565b610149610200366004610ab8565b60046020525f908152604090205481565b6101b6610676565b60035461022c906001600160a01b031681565b6040516001600160a01b039091168152602001610114565b6101076106e9565b6101307f000000000000000000000000000000000000000000000000000000000000000081565b610130610281366004610a3f565b6106f6565b610149610294366004610ad8565b600560209081525f928352604080842090915290825290205481565b6101b66102be366004610ab8565b61070b565b5f80546102cf90610b09565b80601f01602080910402602001604051908101604052809291908181526020018280546102fb90610b09565b80156103465780601f1061031d57610100808354040283529160200191610346565b820191905f5260205f20905b81548152906001019060200180831161032957829003601f168201915b505050505081565b5f6001600160a01b0383166103a15760405162461bcd60e51b8152602060048201526014602482015273617070726f7665207a65726f206164647265737360601b60448201526064015b60405180910390fd5b335f8181526005602090815260408083206001600160a01b03881680855290835292819020869055518581529192917f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925910160405180910390a35060015b92915050565b6001600160a01b0383165f9081526005602090815260408083203384529091528120548281101561046d5760405162461bcd60e51b8152602060048201526012602482015271185b1b1bddd85b98d948195e18d95959195960721b6044820152606401610398565b5f1981146104a35761047f8382610b55565b6001600160a01b0386165f9081526005602090815260408083203384529091529020555b6104ae8585856107d5565b506001949350505050565b6003546001600160a01b031633146104e35760405162461bcd60e51b815260040161039890610b68565b7f00000000000000000000000000000000000000000000000000000000000000006105435760405162461bcd60e51b815260206004820152601060248201526f1b5a5b9d1a5b99c8191a5cd8589b195960821b6044820152606401610398565b61054d8282610923565b5050565b7f00000000000000000000000000000000000000000000000000000000000000006105b15760405162461bcd60e51b815260206004820152601060248201526f189d5c9b9a5b99c8191a5cd8589b195960821b6044820152606401610398565b335f90815260046020526040902054818110156106075760405162461bcd60e51b8152602060048201526014602482015273696e73756666696369656e742062616c616e636560601b6044820152606401610398565b6106118282610b55565b335f9081526004602052604081209190915560028054849290610635908490610b55565b90915550506040518281525f9033907fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef906020015b60405180910390a35050565b6003546001600160a01b031633146106a05760405162461bcd60e51b815260040161039890610b68565b6003546040515f916001600160a01b0316907f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e0908390a3600380546001600160a01b0319169055565b600180546102cf90610b09565b5f6107023384846107d5565b50600192915050565b6003546001600160a01b031633146107355760405162461bcd60e51b815260040161039890610b68565b6001600160a01b03811661077a5760405162461bcd60e51b815260206004820152600c60248201526b7a65726f206164647265737360a01b6044820152606401610398565b6003546040516001600160a01b038084169216907f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e0905f90a3600380546001600160a01b0319166001600160a01b0392909216919091179055565b6001600160a01b03821661082b5760405162461bcd60e51b815260206004820152601860248201527f7472616e7366657220746f207a65726f206164647265737300000000000000006044820152606401610398565b6001600160a01b0383165f908152600460205260409020548181101561088a5760405162461bcd60e51b8152602060048201526014602482015273696e73756666696369656e742062616c616e636560601b6044820152606401610398565b6108948282610b55565b6001600160a01b038086165f9081526004602052604080822093909355908516815290812080548492906108c9908490610b8b565b92505081905550826001600160a01b0316846001600160a01b03167fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef8460405161091591815260200190565b60405180910390a350505050565b6001600160a01b0382166109705760405162461bcd60e51b81526020600482015260146024820152736d696e7420746f207a65726f206164647265737360601b6044820152606401610398565b8060025f8282546109819190610b8b565b90915550506001600160a01b0382165f90815260046020526040812080548392906109ad908490610b8b565b90915550506040518181526001600160a01b038316905f907fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef9060200161066a565b602081525f82518060208401528060208501604085015e5f604082850101526040601f19601f83011684010191505092915050565b80356001600160a01b0381168114610a3a575f80fd5b919050565b5f8060408385031215610a50575f80fd5b610a5983610a24565b946020939093013593505050565b5f805f60608486031215610a79575f80fd5b610a8284610a24565b9250610a9060208501610a24565b929592945050506040919091013590565b5f60208284031215610ab1575f80fd5b5035919050565b5f60208284031215610ac8575f80fd5b610ad182610a24565b9392505050565b5f8060408385031215610ae9575f80fd5b610af283610a24565b9150610b0060208401610a24565b90509250929050565b600181811c90821680610b1d57607f821691505b602082108103610b3b57634e487b7160e01b5f52602260045260245ffd5b50919050565b634e487b7160e01b5f52601160045260245ffd5b818103818111156103ff576103ff610b41565b6020808252600990820152683737ba1037bbb732b960b91b604082015260600190565b808201808211156103ff576103ff610b4156fea2646970667358221220e9502081da0af5014ee32216942e5f04d5b8e69b3cd599926dcdd6a8333c082764736f6c634300081a0033' as const;

/** Creation-code size in bytes (runtime code is embedded inside it). */
export const ERC20_CREATION_BYTES = 4185;
export const ERC20_RUNTIME_BYTES = 3028;
