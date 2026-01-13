import React, { useEffect, useState } from "react";
import coins from "../../../../coin.png";
import { DataGrid } from "@mui/x-data-grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import DeleteIcon from "@mui/icons-material/Delete";
import ClearIcon from "@mui/icons-material/Clear";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { editOrder } from "../../../../Redux/Actions/FronendActions/OrderActions";
import { useDispatch, useSelector } from "react-redux";
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  setPage,
  setPageSize,
} from "../../../../Redux/Reducers/paginationReducer";
import {
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarColumnsButton,
} from "@mui/x-data-grid";
let url = process.env.REACT_APP_API_URL;

const ShowOrder = () => {
  const adminToken = localStorage.getItem("token");
  const dispatch = useDispatch();
  const [view, setView] = useState("Paid");
  const { page, pageSize } = useSelector((state) => state.paginationReducer);
  const [orderData, setOrderData] = useState([]);
  const orderName = "";
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [orderTypeFilter, setOrderTypeFilter] = useState("");
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });
  const [rowCount, setRowCount] = useState(0);
  const localeText = { noRowsLabel: "No Data Found 😔" };
  const Navigate = useNavigate();
  const [query, setQuery] = useState("");

  const columns = [
    {
      field: "orderId",
      width: 140,
      headerName: "ID",
      renderCell: (params) => (
        <div
          style={{
            whiteSpace: "normal",
            lineHeight: "1.5",
            paddingTop: 10,
            paddingBottom: 10,
          }}
        >
          <strong>Id:</strong> {params.row.orderId}
          <br />
          <strong>device:</strong>{" "}
          {params.row.device === "mobile"
            ? params.row.platform
            : params.row.device}
        </div>
      ),
    },
    {
      field: "userInfo",
      headerName: "User Info",
      width: 200,
      renderCell: (params) => (
        <div
          style={{
            whiteSpace: "normal",
            lineHeight: "1.5",
            paddingTop: 10,
            paddingBottom: 10,
          }}
        >
          <strong>Name:</strong> {params.row.User_Name}
          <br />
          <strong>Type:</strong> {params.row.User_Type}
          <br />
          <strong>Mobile:</strong> {params.row.User_Mobile_No}
        </div>
      ),
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      valueGetter: (params) => {
        // Combine all payment info fields into a single string for CSV export
        let paymentDetails = `Name: ${params.row.User_Name || ""}\n`;
        paymentDetails += `Type: ${params.row.User_Type}\n`;
        paymentDetails += `Mobile: ${params.row.User_Mobile_No}\n`;
        return paymentDetails;
      },
    },
    {
      field: "paymentInfo",
      headerName: "Payment Info",
      width: 350,
      renderCell: (params) => (
        <div
          style={{
            whiteSpace: "normal",
            lineHeight: "1.5",
            paddingTop: 10,
            paddingBottom: 10,
          }}
        >
          {params.row.PaymentId && (
            <>
              <strong>ID:</strong> {params.row.PaymentId} <br />
            </>
          )}
          <strong>Date: </strong>
          {new Date(params.row.createdAt).toLocaleString()} <br />
          <strong>Payment Type:</strong> {params.row.PaymentType} <br />
          {params.row.PaymentType === "Cash On Delivery" ? (
            <>
              <strong>COD Payment Status: </strong> {params.row.cod_status}
              <br></br>
              <strong>Payment Status:</strong> {params.row.payment_status}{" "}
              <br />
              <strong>
                {params.row.payment_status === "Paid"
                  ? `Paid Amount:`
                  : `Pending Amount:`}{" "}
              </strong>{" "}
              {params.row.FinalPrice - params.row.cod_advance_amt}
            </>
          ) : (
            <>
              <strong>Payment Status:</strong> {params.row.payment_status}
            </>
          )}
        </div>
      ),
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      valueGetter: (params) => {
        // Combine all payment info fields into a single string for CSV export
        let paymentDetails = `ID: ${params.row.PaymentId || ""}\n`;
        paymentDetails += `Date: ${new Date(
          params.row.createdAt
        ).toLocaleString()}\n`;
        paymentDetails += `Payment Type: ${params.row.PaymentType}\n`;

        if (params.row.PaymentType === "Cash On Delivery") {
          paymentDetails += `COD Payment Status: ${params.row.cod_status}\n`;
          paymentDetails += `Payment Status: ${params.row.payment_status}\n`;
          paymentDetails += `${
            params.row.payment_status === "Paid"
              ? "Paid Amount:"
              : "Pending Amount:"
          } ${params.row.FinalPrice - params.row.cod_advance_amt}`;
        } else {
          paymentDetails += `Payment Status: ${params.row.payment_status}`;
        }
        return paymentDetails;
      },
    },

    {
      field: "Shipping_Charge",
      headerName: "Shipping Charges",
      width: 150,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>
          {params.row.is_delivery_ChargeAdd
            ? `₹${params.row.delivery_Charge}`
            : "----"}
        </div>
      ),
    },
    {
      field: "DiscountPrice",
      headerName: "Amount",
      width: 120,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>
          {params.row.DiscountPrice ? `₹${params.row.DiscountPrice}` : "----"}
        </div>
      ),
    },
    {
      field: "FinalPrice",
      headerName: "Total Amount",
      width: 120,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>
          {params.row.FinalPrice
            ? `₹${params.row.FinalPrice + params.row.CouponPrice}`
            : "----"}
        </div>
      ),
    },
    {
      field: "ActualPayment",
      headerName: "Online Paid Amount",
      width: 140,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>
          {params.row.PaymentType == "2"
            ? params.row.FinalAdavnceCodPrice
              ? `₹${params.row.FinalAdavnceCodPrice}`
              : `----`
            : params.row.ActualPayment
            ? `₹${params.row.ActualPayment}`
            : `----`}
        </div>
      ),
    },
    {
      field: "CouponPrice",
      headerName: "Coupon Amount",
      width: 120,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>{params.row.Coupon ? `₹${params.row.CouponPrice}` : "----"}</div>
      ),
    },

    {
      field: "walletAmount",
      headerName: "Wallet Amount",
      width: 120,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>
          {params.row.walletAmount ? `₹${params.row.walletAmount}` : "----"}
        </div>
      ),
    },

    {
      field: "OrderType",
      headerName: "OrderType",
      width: 100,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },

    {
      field: "action",
      headerName: "Action",
      width: 130,
      renderCell: (params) => (
        <Stack direction="row">
          {params.row.OrderType === "Failed" ? null : (
            <IconButton
              aria-label="add-coins"
              onClick={() =>
                addCoins(
                  params.row.userId,
                  params.row.User_Type,
                  params.row.User_Name,
                  params.row.User_Mobile_No
                )
              }
            >
              <img
                alt="coins"
                style={{ width: "20px", height: "20px" }}
                src={coins}
              />
            </IconButton>
          )}

          {params.row.OrderType === "Failed" ? (
            <IconButton
              aria-label="update"
              onClick={() => handleOrderUpdate(params.row._id)}
            >
              <i className="fas fa-eye font-size-16 font-Icon-Up"></i>
            </IconButton>
          ) : (
            <IconButton
              aria-label="update"
              onClick={() => handleOrderUpdate(params.row._id)}
            >
              <i className="fas fa-pencil-alt font-size-16 font-Icon-Up"></i>
            </IconButton>
          )}
        </Stack>
      ),
      filterable: false,
      sortable: false,
      hide: false,
    },
  ];

  // Get the current page and page size after navigating to the next or previous page
  useEffect(() => {
    setPaginationModel((prev) => ({ ...prev, page: page, pageSize: pageSize }));
    dispatch(setPage(0));
    dispatch(setPageSize(100));
  }, []);

  // get all orders list
  const getOrderData = async () => {
    setOrderData([]);
    setIsLoading(true);
    const res = await axios.get(`${url}/order/get/all`, {
      params: {
        status: view,
        page: paginationModel.page + 1,
        pageSize: paginationModel.pageSize,
      },
      headers: { Authorization: `${adminToken}` },
    });
    setOrderData(res?.data?.orderList || []);
    setRowCount(res?.data?.totalOrders);
    setIsLoading(false);
  };

  //get search orders list
  const searchOrders = async () => {
    setOrderData([]);
    setIsLoading(true);
    const response = await axios.get(`${url}/order/search`, {
      params: {
        query: query || "",
        orderType: orderTypeFilter || "",
        startDate: startDateFilter || "",
        endDate: endDateFilter || "",
        page: paginationModel.page + 1,
        pageSize: paginationModel.pageSize,
      },
      headers: { Authorization: `${adminToken}` },
    });

    setIsLoading(false);
    setOrderData(response?.data?.results || []);
    setRowCount(response?.data?.totalOrders);
  };

  //fetch orders list
  useEffect(() => {
    const fetchData = async () => {
      setOrderData([]);
      try {
        if (
          query === "" &&
          startDateFilter === "" &&
          endDateFilter === "" &&
          orderTypeFilter === ""
        ) {
          await getOrderData(); //if no filters are applied then fetch all all data
        } else {
          await searchOrders(); // else fetch data according to filters
        }
      } catch (error) {
        console.error("Error fetching data", error);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchData();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [
    query,
    startDateFilter,
    endDateFilter,
    orderTypeFilter,
    paginationModel.page,
    paginationModel.pageSize,
    view,
  ]);

  const handlePaginationChange = (newPaginationModel) => {
    setPaginationModel(newPaginationModel);
  };

  const handleOrderUpdate = (id) => {
    dispatch(setPage(paginationModel.page)); // store current page number in redux store
    dispatch(setPageSize(paginationModel.pageSize)); // store current page size in redux store
    dispatch(editOrder(id));
    Navigate(`/admin/editOrders?page=${paginationModel.page}`);
  };

  const addCoins = (id, userType, userName, UserMobile) => {
    const details = {
      fromOrders: true,
      userId: id,
      userType: userType,
      transType: "Credit",
      User_Name: userName,
      User_Mobile_No: UserMobile,
    };
    Navigate("/admin/addCoins", { state: { details } });
  };

  const handleOrderDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${url}/order/delete/${id}`, {
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            setOrderData(orderData.filter((d) => d?._id !== id) || []);
            Swal.fire("Success!", "Order has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "Order has not been deleted!", "error");
          });
      }
    });
  };

  const handleMultipleOrderDelete = () => {
    let idsToDelete = selectedRows;

    Swal.fire({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(`${url}/order/deletes`, {
            data: { ids: idsToDelete },
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            setOrderData(
              orderData?.filter((d) => !idsToDelete?.includes(d?._id)) || []
            );
            Swal.fire("Success!", "Order has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "Order has not been deleted!", "error");
          });
      }
    });
  };

  const handleFilter = () => {
    const filteredOrderList = orderData?.filter((order) => {
      const formattedOrderName = (order?.name || "")
        .toUpperCase()
        .replace(/\s/g, "");

      let isOrderName = true;
      if (orderName)
        isOrderName = formattedOrderName.includes(
          orderName.toUpperCase().replace(/\s/g, "")
        );
      return isOrderName;
    });

    // Apply date filtering
    let filteredByDate = filteredOrderList;
    if (startDateFilter || endDateFilter) {
      filteredByDate = filteredOrderList?.filter((order) => {
        let orderDate = order?.Date;
        const [day, month, year] = orderDate?.split("/");
        const newDate = new Date(year, month - 1, day);
        newDate.setHours(0, 0, 0, 0);

        let isDateInRange = true;
        if (startDateFilter && endDateFilter) {
          const startDate = new Date(startDateFilter);
          startDate.setHours(0, 0, 0, 0);

          const endDate = new Date(endDateFilter);
          endDate.setHours(0, 0, 0, 0);

          isDateInRange = newDate >= startDate && newDate <= endDate;
        } else if (startDateFilter) {
          const startDate = new Date(startDateFilter);
          startDate.setHours(0, 0, 0, 0);
          isDateInRange = newDate >= startDate;
        } else if (endDateFilter) {
          const endDate = new Date(endDateFilter);
          endDate.setHours(0, 0, 0, 0);
          isDateInRange = newDate <= endDate;
        }
        return isDateInRange;
      });
    }

    // Apply order type filtering
    let filteredByOrderType = filteredByDate;
    if (orderTypeFilter) {
      filteredByOrderType = filteredByDate?.filter(
        (order) =>
          order?.OrderType?.toUpperCase() === orderTypeFilter.toUpperCase()
      );
    }

    // Apply search query filtering
    const filteredData = filteredByOrderType?.filter((order) => {
      const formattedSearchQuery = searchQuery.toUpperCase().replace(/\s/g, "");
      const rowValues = Object.values(order);
      for (let i = 0; i < rowValues.length; i++) {
        const formattedRowValue = String(rowValues[i])
          .toUpperCase()
          .replace(/\s/g, "");
        if (formattedRowValue.includes(formattedSearchQuery)) {
          return true;
        }
      }
      return false;
    });

    return filteredData;
  };

  const getRowId = (row) => row._id;

  const handleCellClick = (params, event) => {
    if (event.target.type !== "checkbox") {
      event.stopPropagation();
    }
  };

  const handleClearFilters = () => {
    setStartDateFilter("");
    setEndDateFilter("");
    setOrderTypeFilter("");
  };

  return (
    <div className="main-content">
      <div className="page-content">
        <div className="container-fluid">
          <div className="row">
            <div className="col-2 table-heading">Order List</div>
            {/* <div className="searchContainer mb-3"> */}
            {/* <div className="searchBarcontainer"> */}
            {/* <input */}
            {/* type="text" */}
            {/* placeholder="Search" */}
            {/* value={searchQuery} */}
            {/* onChange={(e) => setSearchQuery(e.target.value)} */}
            {/* className="searchBar" */}
            {/* /> */}
            {/* <ClearIcon */}
            {/* className="cancelSearch" */}
            {/* onClick={() => setSearchQuery("")} */}
            {/* /> */}
            {/* </div> */}
            {/* </div> */}
            <div className="searchContainer mb-3">
              <div className="searchBarcontainer">
                <input
                  type="text"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                  }}
                 
                  className="searchBar"
                />
                <ClearIcon
                  className="cancelSearch"
                  onClick={() => {
                    setQuery("");
                  }}
                />
              </div>
            </div>

            <div className="col-12">
              <TextField
                label="Start Date"
                type="date"
                InputLabelProps={{
                  shrink: true,
                }}
                style={{ margin: "5px", width: "135px" }}
                value={startDateFilter}
                onChange={(e) => setStartDateFilter(e.target.value)}
              />
              <TextField
                label="End Date"
                type="date"
                InputLabelProps={{
                  shrink: true,
                }}
                style={{ margin: "5px", width: "135px" }}
                value={endDateFilter}
                onChange={(e) => setEndDateFilter(e.target.value)}
              />
              <FormControl
                style={{ margin: "2px", width: "135px" }}
                variant="outlined"
                className="dropdown"
              >
                <InputLabel>Order Type</InputLabel>
                <Select
                  value={orderTypeFilter}
                  onChange={(e) => setOrderTypeFilter(e.target.value)}
                  label="Order Type"
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Delivered">Delivered</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Pick Up">Pick Up</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                  <MenuItem value="Rejected">Rejected</MenuItem>
                  <MenuItem value="Returned">Returned</MenuItem>
                  <MenuItem value="Accepted">Accepted</MenuItem>
                </Select>
              </FormControl>

              <button
                className="btn btn-danger waves-effect waves-light"
                style={{ margin: "12px" }}
                onClick={() => handleClearFilters()}
              >
                Clear Filters
              </button>

              <button
                className="btn btn-danger waves-effect waves-light"
                style={{
                  margin: "12px",
                  backgroundColor: view === "Paid" ? "#005a00" : "#f46a6a",
                  borderColor: view === "Paid" ? "#005a00" : "#f46a6a",
                }}
                onClick={() => setView("Paid")}
              >
                Paid Orders
              </button>
              <button
                className="btn btn-danger waves-effect waves-light"
                style={{
                  marginLeft: 0,
                  margin: "12px",
                  backgroundColor: view === "Unpaid" ? "#005a00" : "#f46a6a",
                  borderColor: view === "Unpaid" ? "#005a00" : "#f46a6a",
                }}
                onClick={() => setView("Unpaid")}
              >
                Failed Orders
              </button>

              {/* <div className="card"> */}
              <div className="datagrid-container">
                <DataGrid
                  getRowHeight={() => "auto"}
                  style={{ textTransform: "capitalize", fontSize: 13 }}
                  rows={orderData}
                  columns={columns}
                  checkboxSelection
                  disableSelectionOnClick
                  getRowId={getRowId}
                  filterPanelDefaultOpen
                  filterPanelPosition="top"
                  slots={{
                    toolbar: (props) => (
                      <div>
                        <GridToolbarFilterButton />
                        <GridToolbarColumnsButton />
                        <GridToolbarDensitySelector />
                        <GridToolbarExport
                          csvOptions={{
                            fileName: "Shubh_Libaas_Orders",
                            fields: [
                              "orderId",
                              "userInfo",
                              "paymentInfo",
                              "Shipping_Charge",
                              "DiscountPrice",
                              "FinalPrice",
                              "ActualPayment",
                              "CouponPrice",
                              "walletAmount",
                              "OrderType",
                            ], // Specify your desired column fields here
                          }}
                        />
                      </div>
                    ),
                  }}
                  loading={isLoading}
                  localeText={localeText}
                  onCellClick={handleCellClick}
                  onRowSelectionModelChange={(e) => setSelectedRows(e)}
                  pagination
                  paginationMode={"server"}
                  rowCount={rowCount}
                  pageSizeOptions={[10, 25, 50, 100]}
                  paginationModel={paginationModel}
                  onPaginationModelChange={handlePaginationChange}
                  initialState={{
                    pagination: { paginationModel: { pageSize: 100 } },
                  }}
                />

                {selectedRows.length > 0 && (
                  <div className="row-data">
                    <div>{selectedRows.length} Order selected</div>
                    <DeleteIcon
                      style={{ color: "red" }}
                      className="cursor-pointer"
                      onClick={() => handleMultipleOrderDelete()}
                    />
                  </div>
                )}
              </div>
              {/* </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowOrder;
