// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PharmaChain {
    struct Drug {
        uint256 id;
        string name;
        string manufacturer;
        string batchNumber;
        string activeIngredient;
        uint256 quantity;
        uint256 manufacturingDate;
        uint256 expiryDate;
        string qualityCheckStatus;
        string distributor;
        string shipmentId;
        string carrierName;
        string destination;
        string pharmacy;
        string prescriptionId;
        string patientId;
        string doctorName;
        string status;
        uint256 timestamp;
    }

    mapping(uint256 => Drug) public drugs;
    uint256 public drugCount;

    event DrugAdded(uint256 id, string name, string manufacturer, string batchNumber);
    event DrugTransferred(uint256 id, string fromRole, string toRole);

    // Add drug (Manufacturer)
    function addDrug(
        string memory _name,
        string memory _manufacturer,
        string memory _batchNumber,
        string memory _activeIngredient,
        uint256 _quantity,
        uint256 _manufacturingDate,
        uint256 _expiryDate,
        string memory _qualityCheckStatus
    ) public {
        drugCount++;
        drugs[drugCount] = Drug(
            drugCount,
            _name,
            _manufacturer,
            _batchNumber,
            _activeIngredient,
            _quantity,
            _manufacturingDate,
            _expiryDate,
            _qualityCheckStatus,
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "Manufactured",
            block.timestamp
        );
        emit DrugAdded(drugCount, _name, _manufacturer, _batchNumber);
    }

    // Transfer drug to Distributor
    function transferToDistributor(
        uint256 _id,
        string memory _distributorName,
        string memory _shipmentId,
        string memory _carrierName,
        string memory _destination
    ) public {
        require(_id <= drugCount && _id > 0, "Invalid drug ID");
        require(keccak256(bytes(drugs[_id].status)) == keccak256(bytes("Manufactured")), "Drug must be manufactured");
        Drug storage d = drugs[_id];
        d.distributor = _distributorName;
        d.shipmentId = _shipmentId;
        d.carrierName = _carrierName;
        d.destination = _destination;
        d.status = "At Distributor";
        d.timestamp = block.timestamp;
        emit DrugTransferred(_id, "Manufacturer", "Distributor");
    }

    // Transfer drug to Pharmacy
    function transferToPharmacy(
        uint256 _id,
        string memory _pharmacyName
    ) public {
        require(_id <= drugCount && _id > 0, "Invalid drug ID");
        require(keccak256(bytes(drugs[_id].status)) == keccak256(bytes("At Distributor")), "Drug must be at distributor");
        Drug storage d = drugs[_id];
        d.pharmacy = _pharmacyName;
        d.status = "At Pharmacy";
        d.timestamp = block.timestamp;
        emit DrugTransferred(_id, "Distributor", "Pharmacy");
    }

    // Mark drug as sold to Consumer
    function markAsSold(
        uint256 _id,
        string memory _prescriptionId,
        string memory _patientId,
        string memory _doctorName
    ) public {
        require(_id <= drugCount && _id > 0, "Invalid drug ID");
        require(keccak256(bytes(drugs[_id].status)) == keccak256(bytes("At Pharmacy")), "Drug must be at pharmacy");
        Drug storage d = drugs[_id];
        d.prescriptionId = _prescriptionId;
        d.patientId = _patientId;
        d.doctorName = _doctorName;
        d.status = "Sold";
        d.timestamp = block.timestamp;
        emit DrugTransferred(_id, "Pharmacy", "Consumer");
    }

    // Verify drug authenticity
    function verifyDrug(uint256 _id) public view returns (Drug memory) {
        require(_id <= drugCount && _id > 0, "Invalid drug ID");
        return drugs[_id];
    }
}
