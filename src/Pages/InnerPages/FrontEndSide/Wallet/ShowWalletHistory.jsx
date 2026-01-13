import React, { useEffect, useState } from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import DeleteIcon from "@mui/icons-material/Delete";
import ClearIcon from "@mui/icons-material/Clear";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { TextField } from "@mui/material";
import {
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarColumnsButton,
} from "@mui/x-data-grid";

let url = process.env.REACT_APP_API_URL;

const ShowWalletHistory = () => {
  const adminToken = localStorage.getItem("token");
  const [walletData, setWalletData] = useState([]);
  const [WalletAllData, setWalletAllData] = useState([]);
  const walletName = "";
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });
  const [rowCount, setRowCount] = useState(0);
  const handlePaginationChange = (newPaginationModel) => {
    setPaginationModel(newPaginationModel);
  };

  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");

  const Navigate = useNavigate();

  const localeText = {
    noRowsLabel: "No Data Found 😔",
  };

  const columns = [
    {
      field: "_id",
      width: 140,
      headerName: "ID",
    },
    {
      field: "paymentId",
      width: 140,
      headerName: "Payment ID",
    },
    {
      field: "UserInfo",
      headerName: "User Details",
      width: 160,
      renderCell: (params) => (
        <div className="">
          {params.row.User_Name}
          <br />
          {params.row.User_Mobile_No}
          <br />
          {params.row.User_Type === "1"
            ? "Gold"
            : params.row.User_Type === "2"
              ? "Silver"
              : params.row.User_Type === "3"
                ? "PPO"
                : "Normal User"}
        </div>
      ),
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      valueGetter: (params) => {
        // Combine all payment info fields into a single string for CSV export
        let paymentDetails = `Name: ${params.row.User_Name || ""}\n`;
        //paymentDetails += `Type: ${params.row.User_Type}\n`;
        paymentDetails += `Mobile: ${params.row.User_Mobile_No}\n`;
        return paymentDetails;
      },
    },

    {
      field: "DateTime",
      headerName: "Date & Time",
      width: 180,
      valueGetter: (params) => `${params.row.Date} ${params.row.Time}`,
      filterable: true,
      sortable: true,
    },

    {
      field: "Trans_Type",
      headerName: "Type",
      width: 80,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "Amount",
      headerName: "Amount",
      width: 100,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
      renderCell: (params) => (
        <div>
          {params?.row?.Trans_Type === "Credit" ? (
            <p style={{ color: "green" }}>+{params?.value}</p>
          ) : (
            <p href="#" style={{ color: "red" }}>
              -{params?.value}
            </p>
          )}
        </div>
      ),
    },
    {
      field: "Closing_Balance",
      headerName: "Closing Balance",
      width: 130,
      filterable: true,
      sortable: true,
      renderCell: (params) => (
        <div style={{ fontWeight: "bold", color: "#1976d2" }}>
          ₹{params?.value || 0}
        </div>
      ),
      valueGetter: (params) => params.row.Closing_Balance || 0,
    },
    {
      field: "Description",
      headerName: "Description",
      width: 190,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "remarks",
      headerName: "Remarks",
      width: 120,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "Type",
      headerName: "Actions",
      width: 120,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "action",
      headerName: "Action",
      width: 60,
      renderCell: (params) => (
        <Stack direction="row">
          <IconButton
            aria-label="delete"
            onClick={() => handleWalletDelete(params.row._id)}
          >
            <i className="fas fa-trash-alt font-size-16 font-Icon-Del"></i>
          </IconButton>
          {/* <IconButton
                        aria-label="update"
                        onClick={() => handleWalletUpdate(params.row._id)}
                    >
                        <i className="fas fa-pencil-alt font-size-16 font-Icon-Up"></i>
                    </IconButton> */}
        </Stack>
      ),
      filterable: false,
      sortable: false,
      hide: false,
    },
  ];

  async function getWallet(page, pageSize) {
    setIsLoading(true);
    try {
      const res = await axios.get(`${url}/wallet/history/get`, {
        params: { page: page + 1, pageSize },
        headers: {
          Authorization: `${adminToken}`,
        },
      });
      setWalletData(res?.data?.wallet || []);
      setRowCount(res?.data?.total);
      setIsLoading(false);
      //console.log("res ==> ", res?.data);
    } catch (error) {
      setIsLoading(false);
    }
  }

  async function getWalletDataWithoutPagination() {
    setIsLoading(true);
    try {
      const res = await axios.get(`${url}/wallet/history/get`, {
        params: {},
        headers: {
          Authorization: `${adminToken}`,
        },
      });
      setWalletAllData(res?.data?.wallet || []);

      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const handleSearch = async () => {
      try {
        const response = await axios.get(`${url}/wallet/history/get`, {
          params: { query, startDateFilter, endDateFilter },
          headers: {
            Authorization: adminToken,
          },
        });
        console.log("handleSearch response ==> ", response);
        setResults(response?.data?.wallet || []); // Update state with search results
        setRowCount(response?.data?.total);
      } catch (error) {
        console.error("Error fetching search results", error);
      }
    };
    if (query.trim()) {
      console.log("trim");
      const debounceTimeout = setTimeout(() => handleSearch(), 500); // 500ms delay
      return () => clearTimeout(debounceTimeout); // Cleanup timeout
    } else {
      getWallet(paginationModel.page, paginationModel.pageSize);
      getWalletDataWithoutPagination();
    }
  }, [
    adminToken,
    paginationModel.page,
    paginationModel.pageSize,
    query,
    startDateFilter,
    endDateFilter,
  ]);

  const handleWalletDelete = (id) => {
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
          .delete(`${url}/wallet/history/delete/${id}`, {
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            getWallet(paginationModel.page, paginationModel.pageSize);
            getWalletDataWithoutPagination();
            Swal.fire("Success!", "Wallet has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "Wallet has not been deleted!", "error");
          });
      }
    });
  };

  const handleMultipleWalletDelete = () => {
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
          .delete(`${url}/wallet/history/deletes`, {
            data: { ids: idsToDelete },
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            getWallet(paginationModel.page, paginationModel.pageSize);
            getWalletDataWithoutPagination();
            Swal.fire("Success!", "Wallet has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "Wallet has not been deleted!", "error");
          });
      }
    });
  };

  const handleFilter = () => {
    const filteredWalletList = WalletAllData?.filter((wallet) => {
      const formattedWalletName = (wallet?.name || "")
        .toUpperCase()
        .replace(/\s/g, "");
      let isWalletName = true;
      if (walletName) {
        isWalletName = formattedWalletName.includes(
          walletName.toUpperCase().replace(/\s/g, "")
        );
      }

      return isWalletName;
    });

    // Apply date filtering
    let filteredByDate = filteredWalletList;
    if (startDateFilter || endDateFilter) {
      filteredByDate = filteredWalletList?.filter((wallet) => {
        let walletDate = wallet?.Date;
        const [day, month, year] = walletDate?.split("/");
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

    // Apply search query filtering
    const filteredData = filteredByDate.filter((wallet) => {
      const formattedSearchQuery = searchQuery.toUpperCase().replace(/\s/g, "");
      const rowValues = Object.values(wallet);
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
  };

  return (
    <div className="main-content">
      <div className="page-content">
        <div className="container-fluid">
          <div className="row">
            <div className="col-2 table-heading">Wallet History</div>
            <div className="d-flex flex-wrap gap-2 mt-2">
              <button
                onClick={() => Navigate("/admin/addWallet")}
                className="btn btn-primary waves-effect waves-light"
              >
                Add Wallet <i className="fas fa-arrow-right ms-2"></i>
              </button>
            </div>
            <div className="searchContainer mb-3">
              <div className="searchBarcontainer">
                <input
                  type="text"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="searchBar"
                />
                <ClearIcon
                  className="cancelSearch"
                  onClick={() => {
                    setResults([]);
                    setQuery("");
                  }}
                />
              </div>
            </div>
            <div className="col-12">
              {/* <div className="card"> */}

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
              <button
                className="btn btn-danger waves-effect waves-light"
                style={{ margin: "12px" }}
                onClick={() => handleClearFilters()}
              >
                Clear Filters
              </button>

              <div className="datagrid-container">
                <DataGrid
                  getRowHeight={() => "auto"}
                  style={{ textTransform: "capitalize", fontSize: 13 }}
                  rows={
                    results.length > 0
                      ? results
                      : searchQuery === "" &&
                        startDateFilter === "" &&
                        endDateFilter === ""
                        ? walletData
                        : handleFilter()
                  } // Ensure this returns an array of valid rows
                  columns={columns} // Ensure columns are defined correctly
                  checkboxSelection
                  disableSelectionOnClick
                  getRowId={getRowId} // Ensure this function is defined and returns a unique ID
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
                            fileName: "Shubh_Libaas_Wallet",
                            fields: [
                              "_id",
                              "paymentId",
                              "UserInfo",
                              "DateTime",
                              "Trans_Type",
                              "Amount",
                              "Closing_Balance",
                              "Description",
                              "Remarks",
                              "Type",
                            ], // Specify your desired column fields here
                          }}
                        />
                      </div>
                    ),
                  }}
                  localeText={localeText} // Ensure localeText is defined correctly
                  loading={isLoading} // Ensure isLoading is a boolean
                  onCellClick={handleCellClick} // Ensure this function is defined
                  onRowSelectionModelChange={(e) => setSelectedRows(e)} // Ensure setSelectedRows is defined
                  pagination
                  paginationMode="server"
                  rowCount={rowCount}
                  pageSizeOptions={[10, 25, 50, 100]}
                  rowHeight={46}
                  paginationModel={paginationModel}
                  onPaginationModelChange={handlePaginationChange}
                  initialState={{
                    pagination: { paginationModel: { pageSize: 100 } },
                  }}
                />
                {selectedRows.length > 0 && (
                  <div className="row-data">
                    <div>{selectedRows.length} Wallet row selected</div>
                    <DeleteIcon
                      style={{ color: "red" }}
                      className="cursor-pointer"
                      onClick={() => handleMultipleWalletDelete()}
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

export default ShowWalletHistory;
