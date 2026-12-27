import { useState, useEffect } from "react";
import Tabs from "react-bootstrap/Tabs";
import Tab from "react-bootstrap/Tab";
import { toast } from "react-toastify";
import BootstrapTable from "react-bootstrap-table-next";
import { useNavigate } from "react-router-dom";
import cellEditFactory from "react-bootstrap-table2-editor";
import PrintDailyReportReceipt from "../../print/report/PrintDailyReportReceipt";
import PrintDailyReportInvoice from "../../print/report/PrintDailyReportInvoice";
import axios from "axios";
import { pdf } from "@react-pdf/renderer";
import PrintDailyReportReceiptTable from "../../print/report/PrintDailyReportReceiptTable";
import PrintDailyReportInvoiceTable from "../../print/report/PrintDailyReportInvoiceTable";

const { getRequest, postRequest } = require("../../../api/apiinstance");
const { endpoints } = require("../../../api/constants");

function DailyReport() {
  const nav = useNavigate();

  const newDate = new Date();
  const dateee = String(newDate.getDate()).padStart(2, "0");
  // A date input needs two digits, for example 2027-01-05
  const monthhh = String(newDate.getMonth() + 1).padStart(2, "0");
  const yearrr = newDate.getFullYear();
  const delay = (ms) => new Promise((res) => setTimeout(res, ms));
  const [firstTab, setFirstTab] = useState([]);
  const [secondTab, setSecondTab] = useState([]);
  const [thirdTab, setThirdTab] = useState([]);
  const [fourthTab, setFourthTab] = useState([]);
  const [PDFData, setPDFData] = useState({});

  const [receiptReportPrint, setReceiptReportPrint] = useState(false);
  const [invoiceDispatchPrint, setInvoiceDispatchPrint] = useState(false);
  const [dateVal, setDateVal] = useState(yearrr + "-" + monthhh + "-" + dateee);
  const [totqty, settotqty] = useState(0);
  const [totalweight, settotalweight] = useState(0);

  const InputEvent = (e) => {
    const { name, value } = e.target;
    setDateVal(value);
  };

  const loadData = () => {
    const url1 = endpoints.getDailyReportMaterialReceipt1 + "?date=" + dateVal;
    getRequest(url1, (data) => {
      for (let i = 0; i < data.length; i++) {
        data[i].id = i + 1;
      }
    });
    const url2 = endpoints.getDailyReportMaterialReceipt2 + "?date=" + dateVal;
    getRequest(url2, async (data) => {
      for (let i = 0; i < data.length; i++) {
        data[i].id = i + 1;
      }
      setFirstTab(data);

      let tweight = 0;
      let tqty = 0;
      for (let i = 0; i < data.length; i++) {
        tweight = tweight + data[i].totalWeight || 0;
        tqty = tqty + parseInt(data[i].qty || 0);
      }
      await delay(2000);
      settotalweight(tweight);
      settotqty(tqty);
    });

    const url3 = endpoints.getDailyReportMaterialDispatch + "?date=" + dateVal;
    getRequest(url3, (data) => {
      for (let i = 0; i < data.length; i++) {
        data[i].id = i + 1;
      }
      setSecondTab(data);
    });

    const url4 = endpoints.getDailyReportMaterialSales + "?date=" + dateVal;
    getRequest(url4, (data) => {
      for (let i = 0; i < data.length; i++) {
        data[i].id = i + 1;
      }
      setThirdTab(data);
    });

    const url5 = endpoints.getDailyReportMaterialPurchase + "?date=" + dateVal;
    getRequest(url5, (data) => {
      for (let i = 0; i < data.length; i++) {
        data[i].id = i + 1;
      }
      setFourthTab(data);
    });
  };

  const saveData = () => {
    const updateURL = endpoints.updateSrlWghtMaterialDispatch;

    postRequest(
      updateURL,
      {
        tableData: secondTab,
      },
      (res) => {
        if (res.flag === 1) {
          toast.success(res.message);
        } else {
          toast.error("Uncaught Error");
        }
      },
    );
  };

  const columns1 = [
    {
      text: "id",
      dataField: "id",
      hidden: true,
    },
    {
      text: "RV_No",
      dataField: "RV_No",
    },
    {
      text: "Customer",
      dataField: "Customer",
    },
    {
      text: "CustDocuNo",
      dataField: "CustDocuNo",
    },
    {
      text: "Type",
      dataField: "Type",
    },
    {
      text: "Receipt Details",
      dataField: "mtrl_code",
      headerStyle: { whiteSpace: "nowrap" },
    },
    {
      text: "Quantity",
      dataField: "qty",
    },
    {
      text: "Weight Calculated",
      dataField: "totalweightcalculated",
      headerStyle: { whiteSpace: "nowrap" },
    },
    {
      text: "Actual Weight",
      dataField: "totalWeight",
      headerStyle: { whiteSpace: "nowrap" },
    },
  ];

  const columns2 = [
    {
      text: "id",
      dataField: "id",
      hidden: true,
    },
    {
      text: "Type",
      dataField: "DC_InvType",
      editable: false,
    },
    {
      text: "Inv_No",
      dataField: "Inv_No",
      editable: false,
    },
    {
      text: "Customer",
      dataField: "Cust_Name",
      editable: false,
    },
    {
      text: "Mtrl",
      dataField: "Mtrl",
      editable: false,
    },
    {
      text: "Material",
      dataField: "Material",
      editable: false,
    },
    {
      text: "SrlWt",
      dataField: "SrlWt",
    },
  ];

  const columns3 = [
    {
      text: "id",
      dataField: "id",
      hidden: true,
    },
    {
      text: "Inv_No",
      dataField: "Inv_No",
    },
    {
      text: "Type",
      dataField: "DC_InvType",
    },
    {
      text: "Customer",
      dataField: "Cust_Name",
    },
    {
      text: "Material",
      dataField: "Material",
    },
    {
      text: "Weight",
      dataField: "SrlWt",
    },
  ];

  const columns4 = [
    {
      text: "id",
      dataField: "id",
      hidden: true,
    },
    {
      text: "RV_No",
      dataField: "RV_No",
    },
    {
      text: "CustDocuNo",
      dataField: "CustDocuNo",
    },
    {
      text: "Material",
      dataField: "Material",
    },
    {
      text: "Calculated Weight",
      dataField: "TotalWeightCalculated",
      headerStyle: { whiteSpace: "nowrap" },
    },
    {
      text: "Actual Weight",
      dataField: "TotalWeight",
      headerStyle: { whiteSpace: "nowrap" },
    },
    {
      text: "Quantity",
      dataField: "qty",
    },
  ];

  let invType = [...new Set(secondTab.map((item) => item.DC_InvType))];
  invType = invType.sort();

  //calculate material purchase details
  let fullTable = [];
  for (let i = 0; i < invType.length; i++) {
    let tot = 0;
    let tempdata = [];
    for (let j = 0; j < secondTab.length; j++) {
      if (invType[i] === secondTab[j].DC_InvType) {
        tempdata.push(secondTab[j]);
        tot = tot + parseFloat(secondTab[j].SrlWt);
      }
    }
    let obj = {
      material: invType[i],
      totwt: tot,
      data: tempdata,
    };
    fullTable.push(obj);
  }

  function fetchPDFData() {
    postRequest(endpoints.getPDFData, {}, (res) => {
      setPDFData(res[0]);
    });
  }

  const savePdfToServer1 = async () => {
    try {
      const adjustment = "DailyReceiptReport";
      await axios.post(endpoints.pdfServer, { adjustment });

      const blob = await pdf(
        <PrintDailyReportReceiptTable
          tableData={firstTab}
          date={dateVal}
          totqty={totqty}
          totalweight={totalweight}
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

  const savePdfToServer2 = async () => {
    try {
      const adjustment = "DailyReportInvoice";
      await axios.post(endpoints.pdfServer, { adjustment });

      const blob = await pdf(
        <PrintDailyReportInvoiceTable
          tableData={fullTable}
          date={dateVal}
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

  const printReceipt = async () => {
    savePdfToServer1();
    setReceiptReportPrint(true);
  };

  const printInvoice = async () => {
    savePdfToServer2();
    setInvoiceDispatchPrint(true);
  };

  return (
    <>
      <div>
        {" "}
        <h4 className="title">Raw Material Daily Report</h4>
        <div className="row">
          <div className="d-flex col-md-3">
            <div className="col-md-4">
              <label className="form-label">Select Date</label>
            </div>
            <div className="col-md-5">
              <input
                className="input-field"
                type="date"
                name="date"
                onChange={InputEvent}
                defaultValue={`${yearrr}-${monthhh}-${dateee}`}
              />
            </div>
          </div>
          <div className="col-md-9">
            <button className="button-style" onClick={loadData}>
              Load Data
            </button>
            <button className="button-style" onClick={saveData}>
              Save Data
            </button>
            <button className="button-style" onClick={printReceipt}>
              Print Receipt Report
            </button>
            <button className="button-style" onClick={printInvoice}>
              Print Invoice Dispatch
            </button>
            <button
              className="button-style "
              onClick={() => nav("/MaterialManagement")}
            >
              Close
            </button>
          </div>
        </div>
        <div className="row mt-1">
          <div className="col-md-12">
            <Tabs id="controlled-tab-example" className="mb-3 mt-3 tab_font">
              <Tab eventKey="mat_rece" title="Material Receipt">
                <div style={{ height: "250px", overflowY: "scroll" }}>
                  <BootstrapTable
                    keyField="id"
                    columns={columns1}
                    data={firstTab}
                    striped
                    hover
                    condensed
                    headerClasses="header-class tableHeaderBGColor"
                  ></BootstrapTable>
                </div>
              </Tab>

              <Tab eventKey="mat_dis" title="Material Dispatch">
                <div style={{ height: "250px", overflowY: "scroll" }}>
                  <BootstrapTable
                    keyField="id"
                    columns={columns2}
                    data={secondTab}
                    striped
                    hover
                    condensed
                    headerClasses="header-class tableHeaderBGColor"
                    cellEdit={cellEditFactory({
                      mode: "click",
                      blurToSave: true,
                    })}
                  ></BootstrapTable>
                </div>
              </Tab>

              <Tab eventKey="mat_sale" title="Material Sales">
                <div style={{ height: "250px", overflowY: "scroll" }}>
                  <BootstrapTable
                    keyField="id"
                    columns={columns3}
                    data={thirdTab}
                    striped
                    hover
                    condensed
                    headerClasses="header-class tableHeaderBGColor"
                  ></BootstrapTable>
                </div>
              </Tab>

              <Tab eventKey="mat_pur" title="Material Purchase">
                <div style={{ height: "250px", overflowY: "scroll" }}>
                  <BootstrapTable
                    keyField="id"
                    columns={columns4}
                    data={fourthTab}
                    striped
                    hover
                    condensed
                    headerClasses="header-class tableHeaderBGColor"
                  ></BootstrapTable>
                </div>
              </Tab>
            </Tabs>
          </div>
        </div>
      </div>

      <PrintDailyReportReceipt
        receiptReportPrint={receiptReportPrint}
        setReceiptReportPrint={setReceiptReportPrint}
        tableData={firstTab}
        date={dateVal}
        totalweight={totalweight}
        totqty={totqty}
      />

      <PrintDailyReportInvoice
        setInvoiceDispatchPrint={setInvoiceDispatchPrint}
        invoiceDispatchPrint={invoiceDispatchPrint}
        tableData={fullTable}
        date={dateVal}
      />
    </>
  );
}

export default DailyReport;
