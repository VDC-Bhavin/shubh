import React, { useEffect, useState } from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import DeleteIcon from "@mui/icons-material/Delete";
import ClearIcon from "@mui/icons-material/Clear";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import userImage from "../../../../resources/assets/images/3135715.png";
import { useDispatch } from "react-redux";
import { editUser } from "../../../../Redux/Actions/FronendActions/UserActionsAction";
import Modal from "react-modal";
import ImageModel from "../../../../Components/ImageComp/ImageModel";
import {
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarColumnsButton,
} from "@mui/x-data-grid";

let url = process.env.REACT_APP_API_URL;

const ShowUser = () => {
  const [userData, setUserData] = useState([]);
  const userName = "";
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
  // for big image
  const [selectedImage, setSelectedImage] = useState("");
  const [isModalOpenforImage, setIsModalOpenforImage] = useState(false);

  const handleImageClick = (imageURL) => {
    setSelectedImage(imageURL);
    setIsModalOpenforImage(true);
  };

  const Navigate = useNavigate();
  const dispatch = useDispatch();

  const localeText = {
    noRowsLabel: "No Data Found 😔",
  };

  const columns = [
    {
      field: "_id",
      width: 220,
      headerName: "Id",
    },
    {
      field: "User_Type",
      headerName: "Type",
      width: 90,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "User_Name",
      headerName: "Name",
      width: 130,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "User_Image",
      headerName: "Image",
      width: 110,
      renderCell: (params) => (
        <img
          src={
            `${params?.value?.path}` !== "undefined"
              ? `${url}/${params?.value?.path}`
              : userImage
          }
          alt="User"
          height={35}
          width={35}
          style={{ borderRadius: "50%", cursor: "pointer" }}
          onClick={() =>
            handleImageClick(
              `${params?.value?.path}` !== "undefined"
                ? `${url}/${params?.value?.path}`
                : userImage
            )
          }
        />
      ),
      sortable: false,
      filterable: false,
    },
    {
      field: "User_Email",
      headerName: "Email",
      width: 190,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "User_Mobile_No",
      headerName: "Mobile No",
      width: 115,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "Wallet",
      headerName: "Wallet",
      width: 80,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "Coins",
      headerName: "Coins",
      width: 80,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "Block",
      headerName: "Block",
      width: 85,
      renderCell: (params) => (
        <div className="form-check form-switch-user">
          <input
            type="checkbox"
            className="form-check-input"
            id={`customSwitch-${params.id}`}
            onChange={() => handleUserStatus(params.row, !params.value)}
            checked={params.value}
            onClick={(event) => event.stopPropagation()}
          />
          <label
            className="form-check-label"
            htmlFor={`customSwitch-${params.id}`}
            style={{ color: params.value ? "red" : "grey" }}
          >
            {params.value ? "Block" : "UnBlock"}
          </label>
        </div>
      ),
      filterable: false,
      sortable: true,
      hide: false,
    },
    {
      field: "action",
      headerName: "Action",
      width: 80,
      renderCell: (params) => (
        <Stack direction="row">
          <IconButton
            aria-label="delete"
            onClick={() => handleUserDelete(params.row._id)}
          >
            <i className="fas fa-trash-alt font-size-16 font-Icon-Del"></i>
          </IconButton>
          <IconButton
            aria-label="update"
            onClick={() => handleUserUpdate(params.row)}
          >
            <i className="fas fa-pencil-alt font-size-16 font-Icon-Up"></i>
          </IconButton>
        </Stack>
      ),
      filterable: false,
      sortable: false,
      hide: false,
    },
  ];
  const adminToken = localStorage.getItem("token");

  async function getUser(page, pageSize) {
    setIsLoading(true);
    try {
      const res = await axios.get(`${url}/user/get`, {
        params: { page: page + 1, pageSize },
        headers: {
          Authorization: `${adminToken}`,
        },
      });
      setUserData(res?.data?.user || []);
      setRowCount(res?.data?.totalUsers);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const handleSearch = async () => {
      try {
        const response = await axios.get(`${url}/user/search`, {
          params: { query },
          headers: {
            Authorization: adminToken,
          },
        });
        console.log("handleSearch response ==> ", response);
        setResults(response.data.results || []); // Update state with search results
      } catch (error) {
        console.error("Error fetching search results", error);
      }
    };

    if (query.trim()) {
      const debounceTimeout = setTimeout(() => handleSearch(), 500); // 500ms delay
      return () => clearTimeout(debounceTimeout); // Cleanup timeout
    } else {
      setResults([]);
      getUser(paginationModel.page, paginationModel.pageSize);
    }
  }, [paginationModel.page, paginationModel.pageSize, adminToken, query]);

  const handleUserDelete = (id) => {
    console.log("id ==> ", id);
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
          .delete(`${url}/user/delete/${id}`, {
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            getUser(paginationModel.page, paginationModel.pageSize);
            Swal.fire("Success!", "User has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "User has not been deleted!", "error");
          });
      }
    });
  };

  const handleUserUpdate = (user) => {
    dispatch(editUser(user));
    Navigate("/admin/editUser");
  };

  const handleMultipleUserDelete = () => {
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
          .delete(`${url}/user/deletes`, {
            headers: {
              Authorization: `${adminToken}`,
            },
            data: { ids: idsToDelete },
          })
          .then(() => {
            getUser(paginationModel.page, paginationModel.pageSize);
            Swal.fire("Success!", "User has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "User has not been deleted!", "error");
          });
      }
    });
  };

  const handleUserStatus = async (user, newStatus) => {
    try {
      await axios.patch(`${url}/user/update/status/${user?._id}`, {
        Block: newStatus,
      });
      setUserData(
        userData.map((c) =>
          c._id === user._id ? { ...c, Block: newStatus } : c
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  const handleFilter = () => {
    const filteredUserList = userData?.filter((user) => {
      const formattedUserName = (user?.name || "")
        .toUpperCase()
        .replace(/\s/g, "");
      let isUserName = true;
      if (userName) {
        isUserName = formattedUserName.includes(
          userName.toUpperCase().replace(/\s/g, "")
        );
      }

      return isUserName;
    });

    // Apply search query filtering
    const filteredData = filteredUserList.filter((user) => {
      const formattedSearchQuery = searchQuery.toUpperCase().replace(/\s/g, "");
      const rowValues = Object.values(user);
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

  return (
    <>
      <div className="main-content">
        <div className="page-content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-2 table-heading">User List</div>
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
                <div className="datagrid-container">
                  <DataGrid
                    id="data-grid-id"
                    style={{ textTransform: "capitalize", fontSize: 13 }}
                    rows={results.length > 0 ? results : handleFilter()} // Ensure this returns an array of valid rows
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
                              fileName: "Shubh_Libaas_Users",
                              fields: [
                                "_id",
                                "User_Type",
                                "User_Name",
                                "User_Email",
                                "User_Mobile_No",
                                "Wallet",
                                "Coins",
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
                    paginationMode={"server"} // Enable server-side pagination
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
                      <div>{selectedRows.length} User selected</div>
                      <DeleteIcon
                        style={{ color: "red" }}
                        className="cursor-pointer"
                        onClick={() => handleMultipleUserDelete()}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Modal className="main-content dark" isOpen={isModalOpenforImage}>
        <ImageModel
          isOpen={isModalOpenforImage}
          onClose={() => setIsModalOpenforImage(false)}
          imageURL={selectedImage}
        />
      </Modal>
    </>
  );
};

export default ShowUser;
