import { Fragment, useState, useEffect } from "react";
import { PDFViewer, StyleSheet, pdf } from "@react-pdf/renderer";
import { useLocation } from "react-router-dom";
import PrintIVListServicePartTable from "./PrintIVListServicePartTable";
import Modal from "react-bootstrap/Modal";
import axios from "axios";
import { toast } from "react-toastify";

const { postRequest } = require("../../../api/apiinstance");
const { endpoints } = require("../../../api/constants");

function PrintIVListServicePart({
  isOpen,
  formHeader,
  tableData,
  setIsPrintModalOpen,
  fromType,
  formType,
}) {
  const [PDFData, setPDFData] = useState({});
  const [logoBase64, setLogoBase64] = useState(null);
  const location = useLocation();

  const handleClose = () => {
    setIsPrintModalOpen(false);
  };

  function fetchPDFData() {
    let url1 = endpoints.getPDFData;
    postRequest(url1, {}, async (res) => {
      setPDFData(res[0]);
    });
  }

  const taskNo = formHeader?.TaskNo ?? "";
  const parts = taskNo.split(" ");
  // Get order number
  const orderNum = parts[0];
  // Get schedule number (first + second part)
  const schNo = parts.slice(0, 2).join(" ");

  const savePdfToServer = async () => {
    try {
      const orderNo = orderNum;
      const ordSchNo = schNo;
      let baseName = "";

      if (fromType === "issued") {
        baseName = "IVListIssued";
      } else if (fromType === "closed") {
        baseName = "IVListClosed";
      } else if (formType === "Parts") {
        baseName = "PartsIssueVoucher";
      }

      const adjustment = `${baseName} ${ordSchNo}`;

      await axios.post(endpoints.pdfServer, {
        adjustment,
        WO: "WO",
        OrderNo: orderNo,
        SchNo: ordSchNo,
      });

      const blob = await pdf(
        <PrintIVListServicePartTable
          formHeader={formHeader}
          tableData={tableData}
          PDFData={PDFData}
        />,
      ).toBlob();

      const file = new File([blob], "GeneratedPDF.pdf", {
        type: "application/pdf",
      });

      const formData = new FormData();

      formData.append("file", file);

      const response = await axios.post(endpoints.savePdf, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        toast.success("PDF saved successfully!");
      }
    } catch (error) {
      console.error("Error saving PDF to server:", error);
    }
  };

  useEffect(() => {
    fetchPDFData();
  }, []);

  return (
    <Modal show={isOpen} onHide={handleClose} fullscreen>
      <Modal.Header closeButton>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <Modal.Title>Assembly Parts Issue Voucher</Modal.Title>
          <button className="button-style" onClick={savePdfToServer}>
            Save to Server
          </button>
        </div>
      </Modal.Header>
      <Modal.Body>
        <Fragment>
          <PDFViewer width="1200" height="600" filename="IVListPart.pdf">
            <PrintIVListServicePartTable
              formHeader={formHeader}
              tableData={tableData}
              PDFData={PDFData}
            />
          </PDFViewer>
        </Fragment>
      </Modal.Body>
    </Modal>
  );
}

export default PrintIVListServicePart;
