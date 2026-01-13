import React, { useEffect, useState } from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import DeleteIcon from "@mui/icons-material/Delete";
import ClearIcon from "@mui/icons-material/Clear";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { editProduct } from "../../../../Redux/Actions/BackendActions/ProductAction";
import { showVariation } from "../../../../Redux/Actions/BackendActions/VariationAction";
import { FormControl, MenuItem, Select } from "@mui/material";
import ImageModel from "../../../../Components/ImageComp/ImageModel";
import Modal from "react-modal";
import {
  setPage,
  setPageSize,
  setFilterModel,
  setSortModel,
} from "../../../../Redux/Reducers/paginationReducer";
let url = process.env.REACT_APP_API_URL;

const ShowProduct = () => {
  const adminToken = localStorage.getItem("token");
  const { page, pageSize, filterModel, sortModel } = useSelector((state) => state.paginationReducer);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });
  const [rowCount, setRowCount] = useState(0);
  const [productData, setProductData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // for big image
  const [selectedImage, setSelectedImage] = useState("");
  const [isModalOpenforImage, setIsModalOpenforImage] = useState(false);

  const [currentFilterModel, setCurrentFilterModel] = useState(filterModel || { items: [] });
  const [currentSortModel, setCurrentSortModel] = useState(sortModel || []);

  const Navigate = useNavigate();
  const dispatch = useDispatch();

  const handleImageClick = (imageURL) => {
    setSelectedImage(imageURL);
    setIsModalOpenforImage(true);
  };

  const localeText = {
    noRowsLabel: "No Data Found 😔",
  };

  const LazyImage = ({ src, alt, onClick }) => {
    const [imageSrc, setImageSrc] = useState(null);
    const [isHighResLoaded, setHighResLoaded] = useState(false);

    useEffect(() => {
      // Low-res placeholder
      const lowResImage = `${src}?w=35&blur=10`;
      setImageSrc(lowResImage);

      // Load high-res in the background
      const img = new Image();
      img.src = src;
      img.onload = () => {
        setImageSrc(src); // Set high-res image when loaded
        setHighResLoaded(true);
      };
    }, [src]);

    return (
      <img
        src={imageSrc}
        alt={alt}
        height={35}
        width={35}
        style={{
          borderRadius: "50%",
          cursor: "pointer",
          filter: isHighResLoaded ? "none" : "blur(5px)",
          transition: "filter 0.3s ease",
        }}
        onClick={onClick}
      />
    );
  };

  const columns = [
    {
      field: "_id",
      width: 90,
      headerName: "Id",
    },
    {
      field: "Product_Name",
      headerName: "Product Name",
      width: 150,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "SKU_Code",
      headerName: "SKU Code",
      width: 90,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "category",
      headerName: "Category",
      width: 150,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },
    {
      field: "brand",
      headerName: "Brand",
      width: 100,
      filterable: true,
      sortable: true,
      filterType: "multiselect",
    },

    {
      field: "Product_Image",
      headerName: "Image",
      width: 90,
      renderCell: (params) => (
        <LazyImage
          src={`${params?.row?.Product_Image}`}
          alt="Product Image"
          onClick={() => handleImageClick(params?.row?.Product_Image)}
        />
      ),
      sortable: false,
      filterable: false,
    },
    {
      field: "Product_Status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => (
        <div className="form-check form-switch">
          <input
            type="checkbox"
            className="form-check-input"
            id={`customSwitch-${params.id}`}
            onChange={() => handleProductStatus(params.row, !params.value)}
            checked={params.value}
            onClick={(event) => event.stopPropagation()}
          />
          <label
            className="form-check-label"
            htmlFor={`customSwitch-${params.id}`}
            style={{ color: params.value ? "green" : "grey" }}
          >
            {params.value ? "Enable" : "Disable"}
          </label>
        </div>
      ),
      filterable: false,
      sortable: true,
      // filterType: "dropdown",
      // hide: false,
    },
    {
      field: "Features",
      headerName: "Features",
      width: 120,
      renderCell: (params) => {
        const selectedFeature = params.row["Features"];
        return (
          <FormControl variant="outlined" size="small">
            <Select
              style={{ height: "20px", width: "100px" }}
              value={getSelectedFeatureValue(params.row)}
              onChange={(e) =>
                handleProductFeatures(params.row, !params.value, e.target.value)
              }
            >
              <MenuItem value="none">None</MenuItem>
              <MenuItem value="ready">Ready to Wear</MenuItem>
              <MenuItem value="popular">Popular Pick</MenuItem>
              <MenuItem value="trendy">Trendy Collection</MenuItem>
              <MenuItem value="home">Best Selling</MenuItem>
            </Select>
          </FormControl>
        );
      },
      filterable: false,
      sortable: false,
      editable: true, // Allow editing the features directly in the DataGrid
    },
    {
      field: "Shipping",
      headerName: "Shipping",
      width: 120,
      renderCell: (params) => {
        return (
          <FormControl variant="outlined" size="small">
            <Select
              style={{ height: "20px", width: "100px" }}
              value={getSelectedShippingValue(params.row)}
              onChange={(e) =>
                handleProductShipping(params.row, !params.value, e.target.value)
              }
            >
              {/* <MenuItem value="none">None</MenuItem> */}
              <MenuItem value="PRE LAUNCH">PRE LAUNCH</MenuItem>
              <MenuItem value="READY TO SHIP">READY TO SHIP</MenuItem>
            </Select>
          </FormControl>
        );
      },
      filterable: false,
      sortable: false,
      editable: true, // Allow editing the features directly in the DataGrid
    },
    {
      field: "action",
      headerName: "Action",
      width: 90,
      renderCell: (params) => (
        <Stack direction="row">
          <IconButton
            aria-label="delete"
            onClick={() => handleProductDelete(params.row._id)}
          >
            <i className="fas fa-trash-alt font-size-16 font-Icon-Del"></i>
          </IconButton>
          <IconButton
            aria-label="edit"
            onClick={() => handleProductUpdate(params.row)}
          >
            <i className="fas fa-pencil-alt font-size-16 font-Icon-Up"></i>
          </IconButton>
        </Stack>
      ),
      filterable: false,
      sortable: false,
      hide: false,
    },
    {
      field: "Variation",
      headerName: "Variation",
      width: 90,
      renderCell: (params) => (
        <Stack direction="row">
          <IconButton
            aria-label="delete"
            onClick={() => handleVariationView(params.row)}
          >
            <i className="fas fa-eye font-Icon-view" />
          </IconButton>
        </Stack>
      ),
      filterable: false,
      sortable: false,
      hide: false,
    },
  ];

  //Get the current page and page size after navigating to the next or previous page
  useEffect(() => {
    setPaginationModel((prev) => ({ ...prev, page: page, pageSize: pageSize }));
    if (filterModel) setCurrentFilterModel(filterModel);
    if (sortModel) setCurrentSortModel(sortModel);

    // Clear after setting to avoid affecting other pages
    dispatch(setPage(0));
    dispatch(setPageSize(100));
    dispatch(setFilterModel(undefined));
    dispatch(setSortModel(undefined));
  }, []);

  const handleFilterChange = (newFilterModel) => {
    setCurrentFilterModel(newFilterModel);
  };

  const handleSortChange = (newSortModel) => {
    setCurrentSortModel(newSortModel);
  };

  // get products from backend
  useEffect(() => {
    console.log(adminToken);
    async function getProduct() {
      setProductData([]);
      setIsLoading(true);
      try {
        const res = await axios.get(`${url}/product/get`, {
          params: {
            search: query ? query : "",
            page: paginationModel.page + 1, // backend expects 1-based index
            pageSize: paginationModel.pageSize,
          },
          headers: {
            Authorization: `${adminToken}`,
          },
        });
        console.log(res?.data?.product);
        setProductData(res?.data?.product || []);
        setRowCount(res?.data?.totalProducts || 0);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setIsLoading(false);
      }
    }

    const delayDebounce = setTimeout(() => {
      getProduct();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [paginationModel, adminToken, query]);

  const handleProductDelete = (id) => {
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
          .delete(`${url}/product/delete/${id}`, {
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            setProductData(productData.filter((d) => d?._id !== id));
            Swal.fire("Success!", "Product has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "Product has not been deleted!", "error");
          });
      }
    });
  };

  const handleMultipleProductDelete = () => {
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
          .delete(`${url}/product/deletes`, {
            data: { ids: idsToDelete },
            headers: {
              Authorization: `${adminToken}`,
            },
          })
          .then(() => {
            setProductData(
              productData?.filter((d) => !idsToDelete?.includes(d?._id))
            );
            Swal.fire("Success!", "Product has been deleted!", "success");
          })
          .catch((err) => {
            console.log(err);
            Swal.fire("Error!", "Product has not been deleted!", "error");
          });
      }
    });
  };

  const handlePaginationChange = (newPaginationModel) => {
    setPaginationModel(newPaginationModel);
  };

  const handleProductUpdate = (product) => {
    dispatch(setPage(paginationModel.page));
    dispatch(setPageSize(paginationModel.pageSize));
    dispatch(setFilterModel(currentFilterModel)); // Add this
    dispatch(setSortModel(currentSortModel)); // Add this
    dispatch(editProduct(product));
    Navigate("/admin/editProduct");
  };

  const handleVariationView = (product) => {
    dispatch(setPage(paginationModel.page));
    dispatch(setPageSize(paginationModel.pageSize));
    dispatch(setFilterModel(currentFilterModel)); // Add this
    dispatch(setSortModel(currentSortModel)); // Add this
    dispatch(showVariation(product));
    Navigate("/admin/showVariation");
  };

  const handleProductStatus = async (product, newStatus) => {
    try {
      await axios.patch(
        `${url}/product/update/status/${product?._id}`,
        {
          Product_Status: newStatus,
        },
        {
          headers: {
            Authorization: `${adminToken}`,
          },
        }
      );

      const updatedProductData = productData.map((c) =>
        c._id === product._id ? { ...c, Product_Status: newStatus } : c
      );
      setProductData(updatedProductData);
    } catch (error) {
      console.log(error);
    }
  };

  const handleProductFeatures = async (product, newStatus, name) => {
    let readyStatus = false;
    let trendyStatus = false;
    let popularStatus = false;
    let homeStatus = false;

    if (name === "ready") {
      readyStatus = newStatus;
    } else if (name === "trendy") {
      trendyStatus = newStatus;
    } else if (name === "popular") {
      popularStatus = newStatus;
    } else if (name === "home") {
      homeStatus = newStatus;
    }

    try {
      await axios.patch(
        `${url}/product/update/features/${product?._id}`,
        {
          Ready_to_wear: readyStatus,
          Popular_pick: popularStatus,
          Trendy_collection: trendyStatus,
          HomePage: homeStatus,
        },
        {
          headers: {
            Authorization: `${adminToken}`,
          },
        }
      );

      const updatedProductData = productData.map((c) =>
        c._id === product._id
          ? {
            ...c,
            Ready_to_wear: readyStatus,
            Popular_pick: popularStatus,
            Trendy_collection: trendyStatus,
            HomePage: homeStatus,
          }
          : c
      );
      setProductData(updatedProductData);
    } catch (error) {
      console.log(error);
    }
  };

  const handleProductShipping = async (product, newStatus, name) => {
    try {
      await axios.patch(
        `${url}/product/update/shipping/${product?._id}`,
        {
          Shipping: name,
        },
        {
          headers: {
            Authorization: `${adminToken}`,
          },
        }
      );

      const updatedProductData = productData.map((c) =>
        c._id === product._id
          ? {
            ...c,
            Shipping: name,
          }
          : c
      );
      setProductData(updatedProductData);
    } catch (error) {
      console.log(error);
    }
  };

  const getSelectedFeatureValue = (product) => {
    if (product?.Ready_to_wear) {
      return "ready";
    } else if (product?.Popular_pick) {
      return "popular";
    } else if (product?.Trendy_collection) {
      return "trendy";
    } else if (product?.HomePage) {
      return "home";
    } else {
      return "none";
    }
  };

  const getSelectedShippingValue = (product) => {
    if (product?.Shipping === "PRE LAUNCH") {
      return "PRE LAUNCH";
    } else if (product?.Shipping === "READY TO SHIP") {
      return "READY TO SHIP";
    } else {
      return "none";
    }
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
              <div className="col-2 table-heading">Product List</div>
              <div className="d-flex flex-wrap gap-2 mt-2">
                <button
                  onClick={() => Navigate("/admin/addProduct")}
                  className="btn btn-primary waves-effect waves-light"
                >
                  Add Product <i className="fas fa-arrow-right ms-2"></i>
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
                      setQuery("");
                    }}
                  />
                </div>
              </div>
              <div className="col-12">
                <div className="">
                  <div className="datagrid-container">
                    <DataGrid
                      style={{ textTransform: "capitalize" }}
                      rows={productData}
                      columns={columns}
                      checkboxSelection
                      disableSelectionOnClick
                      getRowId={getRowId}
                      filterPanelDefaultOpen
                      filterPanelPosition="top"
                      filterModel={currentFilterModel} // Add this
                      onFilterModelChange={handleFilterChange} // Add this
                      sortModel={currentSortModel} // Add this
                      onSortModelChange={handleSortChange} // Add this
                      slots={{
                        toolbar: (props) => (
                          <div>
                            <GridToolbar />
                          </div>
                        ),
                      }}
                      localeText={localeText}
                      loading={isLoading}
                      onCellClick={handleCellClick}
                      onRowSelectionModelChange={(e) => setSelectedRows(e)}
                      initialState={{
                        pagination: { paginationModel: { pageSize: 100 } },
                      }}
                      pagination
                      paginationMode={"server"}
                      rowCount={rowCount}
                      pageSizeOptions={[10, 25, 50, 100]}
                      paginationModel={paginationModel}
                      onPaginationModelChange={handlePaginationChange}
                    />
                    {selectedRows.length > 0 && (
                      <div className="row-data">
                        <div>{selectedRows.length} Product selected</div>
                        <DeleteIcon
                          style={{ color: "red" }}
                          className="cursor-pointer"
                          onClick={() => handleMultipleProductDelete()}
                        />
                      </div>
                    )}
                  </div>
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

export default ShowProduct;
