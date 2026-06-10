// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title InvoiceRegistry
 * @dev Registry on-chain untuk menyimpan hash invoice Web4Go
 * @author Web4Go Development Team
 */
contract InvoiceRegistry {
    
    // Struct untuk menyimpan record invoice
    struct InvoiceRecord {
        string invoiceId;     // ID invoice dari database (INV-2025-XXXX)
        bytes32 dataHash;     // SHA-256 hash dari data invoice
        uint256 timestamp;    // Unix timestamp saat direcord
        address recorder;     // Wallet address yang merecord
        bool exists;          // Flag untuk cek keberadaan record
    }

    // Storage mapping dari invoiceId string ke InvoiceRecord
    mapping(string => InvoiceRecord) private records;

    // Counter total invoice yang sudah direcord
    uint256 public totalRecords;

    // Address owner contract (Web4Go wallet)
    address public owner;

    // Events for indexing in block explorer
    event InvoiceRecorded(
        string indexed invoiceId,
        bytes32 indexed dataHash,
        address recorder,
        uint256 timestamp
    );

    // Constructor
    constructor() {
        owner = msg.sender;
        totalRecords = 0;
    }

    // Modifier only owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    /**
     * @dev Record hash invoice ke blockchain
     * @param invoiceId ID invoice dari database
     * @param dataHash  SHA-256 hash dari JSON data invoice
     */
    function recordInvoice(
        string memory invoiceId,
        bytes32 dataHash
    ) public onlyOwner {
        require(!records[invoiceId].exists, "Invoice already recorded");
        require(bytes(invoiceId).length > 0, "Invoice ID cannot be empty");
        require(dataHash != bytes32(0), "Hash cannot be zero");

        records[invoiceId] = InvoiceRecord({
            invoiceId: invoiceId,
            dataHash: dataHash,
            timestamp: block.timestamp,
            recorder: msg.sender,
            exists: true
        });

        totalRecords++;

        emit InvoiceRecorded(
            invoiceId,
            dataHash,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @dev Verifikasi keaslian invoice
     * @param invoiceId ID invoice yang ingin diverifikasi
     * @param dataHash  Hash yang di-generate ulang dari data saat ini
     * @return isValid  true jika hash cocok (data tidak dimanipulasi)
     * @return timestamp Waktu saat invoice direcord
     */
    function verifyInvoice(
        string memory invoiceId,
        bytes32 dataHash
    ) public view returns (bool isValid, uint256 timestamp) {
        InvoiceRecord memory record = records[invoiceId];
        if (!record.exists) return (false, 0);
        
        isValid = (record.dataHash == dataHash);
        timestamp = record.timestamp;
    }

    /**
     * @dev Ambil detail record invoice (read-only, publik)
     * @param invoiceId ID invoice yang ingin dicek
     * @return Record invoice yang tersimpan di blockchain
     */
    function getRecord(
        string memory invoiceId
    ) public view returns (InvoiceRecord memory) {
        return records[invoiceId];
    }

    /**
     * @dev Cek apakah invoice sudah pernah direcord
     * @param invoiceId ID invoice yang ingin dicek
     */
    function isRecorded(
        string memory invoiceId
    ) public view returns (bool) {
        return records[invoiceId].exists;
    }
}
