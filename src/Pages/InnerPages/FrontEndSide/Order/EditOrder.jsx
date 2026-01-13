import React, { useEffect, useState } from "react";
import Modal from "react-modal";
import { useSelector } from "react-redux";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
let url = process.env.REACT_APP_API_URL;

const ShowOrderDetails = () => {
  const adminToken = localStorage.getItem("token");
  // this data provided by redux store
  const selectOrderId = useSelector((state) => state?.OrderDataChange?.payload);
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState([]);
  const [addressDetails, setAddressDetails] = useState([]);
  const [productDetails, setProductDetails] = useState([]);
  const [couponDetails, setCouponDetails] = useState([]);
  const [orderType, setOrderType] = useState();
  const [tracking_id, setTracking_id] = useState(orderDetails?.tracking_id);
  const [deliveryCharge, setDeliveryCharge] = useState();
  const [coins, setCoins] = useState();
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [variationImage, setVariationImage] = useState();

  useEffect(() => {
    setTracking_id(orderDetails?.tracking_id);
  }, [orderDetails?.userId, adminToken, orderDetails?.tracking_id]);

  useEffect(() => {
    async function getOrderDetails() {
      try {
        let response = await axios.get(
          `${url}/order/get/single/${selectOrderId}`,
          {
            headers: {
              Authorization: `${adminToken}`,
            },
          }
        );
        console.log("order response == > ", response);
        setOrderDetails(response?.data?.order);
        setAddressDetails(orderDetails.Address);
        console.log("orderDetails orderDetails.Address", orderDetails.Address);
        setProductDetails(orderDetails?.cartData);
        setCouponDetails(orderDetails?.Coupon);
      } catch (error) {
        console.log(error);
      }
    }

    getOrderDetails();
  }, [
    adminToken,
    productDetails,
    selectOrderId,
    orderDetails,
    addressDetails,
    couponDetails,
    orderDetails?.delivery_Charge,
  ]);

  // for create orderType
  const createOrderType = [
    "Pending",
    "Accepted",
    "Pick Up",
    "Rejected",
    "Delivered",
    "Cancelled",
    "Returned",
  ];

  // for update orderType
  const handleUpdateOrderType = async () => {
    let paymentStatus;

    if (orderType === "5" && orderDetails?.cod_status === "Paid") {
      paymentStatus = "Paid";
    }

    console.log("orderType", orderType, paymentStatus);
    const data = {
      orderType: orderType,
      UserName: orderDetails?.User_Name,
      trackingId: tracking_id,
      payment_status: paymentStatus,
    };

    const urlApi = `${url}/order/update/type/${selectOrderId}`;
    console.log("data ==>", data, urlApi);
    let response = await axios.put(urlApi, data, {
      headers: {
        Authorization: `${adminToken}`,
      },
    });
    console.log("response ==>", response);
    if (response?.data?.type === "success") {
      navigate("/admin/showOrders");
    } else {
      console.log(`error`);
    }
  };

  const [isShippingSubmitting, setIsShippingSubmitting] = useState(false);
  const handleAddShipping = async () => {
    setIsShippingSubmitting(true);
    try {
      const urlApi = `${url}/order/update/deliveryCharges/${selectOrderId}`;

      if (
        deliveryCharge === undefined ||
        deliveryCharge === null ||
        deliveryCharge === ""
      ) {
        return Swal.fire("Error!", "Enter delivery charges", "error");
      } else if (deliveryCharge < 0) {
        return Swal.fire(
          "Error!",
          "Delivery charges cannot be negative",
          "error"
        );
      }
      let response = await axios.put(
        urlApi,
        {
          delivery_Charge: deliveryCharge,
          userId: orderDetails?.userId,
          order: orderDetails?.orderId,
        },
        {
          headers: {
            Authorization: `${adminToken}`,
          },
        }
      );
      if (response?.data?.type === "success") {
        Swal.fire("Success!", response?.data?.message, "success");
      } else if (response?.data?.type === "error") {
        Swal.fire("Error!", response?.data?.message, "error");
      }
    } catch (error) {
      Swal.fire("Error!", "Something went wrong", "error");
    } finally {
      setIsShippingSubmitting(false); // Re-enable the button after the operation
    }
  };

  const [isCoinsSubmitting, setIsCoinsSubmitting] = useState(false);
  const handleAddCoins = async () => {
    setIsCoinsSubmitting(true);
    if (coins) {
      try {
        const formData = {
          amount: coins,
          userId: orderDetails?.userId,
          userType: orderDetails?.User_Type,
          transType: "Credit",
        };
        let response = await axios.post(
          `${url}/coins/history/add/byadmin`,
          formData,
          {
            headers: {
              Authorization: `${adminToken}`,
            },
          }
        );

        if (response?.data?.type === "success") {
          await Swal.fire("Success!", response?.data?.message, "success");
        } else if (response?.data?.type === "error") {
          await Swal.fire("Error!", response?.data?.message, "error");
        }
      } catch (error) {
        await Swal.fire(
          "Error!",
          "Coins not added! Something went wrong",
          "error"
        );
      } finally {
        setIsCoinsSubmitting(false);
      }
    }
  };

  const handleUpdateCoinsInOrder = async () => {
    setIsCoinsSubmitting(true);

    try {
      const urlApi = `${url}/order/update/coins/${selectOrderId}`;
      let response = await axios.put(
        urlApi,
        { coins },
        {
          headers: {
            Authorization: `${adminToken}`,
          },
        }
      );

      if (response?.data?.type === "success") {
        await Swal.fire("Success!", response?.data?.message, "success");
      } else if (response?.data?.type === "error") {
        await Swal.fire("Error!", response?.data?.message, "error");
      }
    } catch (error) {
      await Swal.fire("Error!", "Something went wrong", "error");
    } finally {
      setIsCoinsSubmitting(false);
    }
  };

  return (
    <>
      <div className="main-content dark">
        <div className="page-content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-2 table-heading">Edit Orders</div>
              <div className="col-12 mt-2">
                <div className="card">
                  <div className="card-body">
                    <from>
                      <div className="mt-2">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-3"
                          style={{
                            color: "#5b73e8",
                            textDecoration: "underline",
                          }}
                        >
                          Add Delivery Charges/coins :
                        </label>

                        <div className="mb-3 row">
                          <div className="col-md-6">
                            <label
                              htmlFor="example-text-input"
                              className="col-form-label"
                            >
                              Delivery Charge :-
                            </label>
                            <div className=" mt-1">
                              <input
                                type="number"
                                name="name"
                                id="name"
                                value={
                                  orderDetails?.is_delivery_ChargeAdd
                                    ? orderDetails?.delivery_Charge
                                    : deliveryCharge
                                }
                                className="form-control"
                                onChange={(e) =>
                                  setDeliveryCharge(e.target.value)
                                }
                                readOnly={
                                  orderDetails?.is_delivery_ChargeAdd
                                    ? true
                                    : false
                                }
                              />
                              {orderDetails?.is_delivery_ChargeAdd ? null : (
                                <button
                                  className="btn btn-info my-3"
                                  disabled={isShippingSubmitting}
                                  onClick={() => {
                                    handleAddShipping();
                                  }}
                                >
                                  <i className="fas fa-save"></i>{" "}
                                  {isShippingSubmitting
                                    ? "Processing..."
                                    : "Add Charges"}
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="col-md-6">
                            <label
                              htmlFor="example-text-input"
                              className="col-form-label"
                            >
                              Add Coins :-
                            </label>
                            <div className="mt-1">
                              <input
                                type="text"
                                name="phone"
                                id="phone"
                                value={
                                  orderDetails?.coins
                                    ? orderDetails?.coins
                                    : coins
                                }
                                className="form-control mb-3"
                                onChange={(e) => setCoins(e.target.value)}
                                readOnly={orderDetails?.coins ? true : false}
                              />

                              {orderDetails?.coins ? null : (
                                <button
                                  className="btn btn-info mb-3"
                                  disabled={isCoinsSubmitting}
                                  onClick={() => {
                                    if (
                                      coins === undefined ||
                                      coins === null ||
                                      coins === ""
                                    ) {
                                      return Swal.fire(
                                        "Error!",
                                        "Enter Coins Amount",
                                        "error"
                                      );
                                    } else if (coins < 0) {
                                      return Swal.fire(
                                        "Error!",
                                        "Coins Amount cannot be negative",
                                        "error"
                                      );
                                    }
                                    handleAddCoins();
                                    handleUpdateCoinsInOrder();
                                  }}
                                >
                                  <i className="fas fa-save"></i>{" "}
                                  {isCoinsSubmitting
                                    ? "Processing..."
                                    : "Add Coins"}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </from>

                    <form>
                      <div className="mt-2">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-3"
                          style={{
                            color: "#5b73e8",
                            textDecoration: "underline",
                          }}
                        >
                          User Details :
                        </label>
                        <div className="mb-3 row">
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            User Name :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={orderDetails?.User_Name}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Mobile Number :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="phone"
                              id="phone"
                              value={orderDetails?.User_Mobile_No}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Type :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="phone"
                              id="phone"
                              value={
                                orderDetails?.User_Type === "1"
                                  ? "Gold"
                                  : orderDetails?.User_Type === "2"
                                  ? "Silver"
                                  : orderDetails?.User_Type === "3"
                                  ? "PPO"
                                  : "Normal User"
                              }
                              className="form-control"
                              readOnly
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-2">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-3"
                          style={{
                            color: "#5b73e8",
                            textDecoration: "underline",
                          }}
                        >
                          Delivery Details :
                        </label>

                        <div className="mb-3 row">
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Customer Name:-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.Name}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Type:-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.Type}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            {addressDetails?.Type} no :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.House}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Full Address:-
                          </label>
                          <div className="col-md-10 mt-1">
                            <textarea
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.Full_Address}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          ></label>
                          <div className="col-md-4 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.City}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <div className="col-md-3 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.State}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <div className="col-md-3 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={addressDetails?.Pincode}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Contact Number :-
                          </label>
                          <div className="col-md-4 mt-1">
                            <input
                              type="text"
                              name="phone"
                              id="phone"
                              value={addressDetails?.Phone_Number}
                              className="form-control"
                              readOnly
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 row">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-2 col-form-label"
                        >
                          Reseller Name :-
                        </label>
                        <div className="col-md-10 mt-1">
                          <input
                            type="text"
                            name="phone"
                            id="phone"
                            value={orderDetails?.User_Name}
                            className="form-control"
                            readOnly
                          />
                        </div>
                        <label
                          htmlFor="example-text-input"
                          className="col-md-2 col-form-label"
                        >
                          Reseller Mobile No. :-
                        </label>
                        <div className="col-md-10 mt-1">
                          <input
                            type="text"
                            name="phone"
                            id="phone"
                            value={orderDetails?.User_Mobile_No}
                            className="form-control"
                            readOnly
                          />
                        </div>
                      </div>

                      <div className="mt-2">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-3"
                          style={{
                            color: "#5b73e8",
                            textDecoration: "underline",
                          }}
                        >
                          Order Details :
                        </label>
                        <div className="mb-3 row">
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Order Id :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={orderDetails?.orderId}
                              className="form-control"
                              readOnly
                            />
                          </div>
                        </div>
                      </div>

                      <div className="form-group mt-3">
                        <label className="col-md-2 control-label">
                          Product details :-
                        </label>
                        <div className="col-md-12 ">
                          <table id="t01" style={{ width: "100%" }} border="1">
                            <tr>
                              <th>Product</th>
                              <th>SKU Code</th>
                              <th>Image</th>
                              <th>Color</th>
                              <th>Size</th>
                              <th>Quantity</th>
                              <th>Price</th>
                              <th>Total Price</th>
                            </tr>

                            {productDetails &&
                              productDetails?.map((product, index) => {
                                return (
                                  <tr key={index}>
                                    <td>
                                      {product?.product?.Product_Name?.slice(
                                        0,
                                        30
                                      ) + "..."}
                                    </td>
                                    <td>{product?.product?.SKU_Code}</td>
                                    <td>
                                      {
                                        <img
                                          onClick={() => {
                                            setIsImageOpen(true);
                                            setVariationImage(
                                              product.variationImage
                                            );
                                          }}
                                          src={product.variationImage}
                                          alt="Product Image"
                                          style={{
                                            width: "50px",
                                            height: "50px",
                                          }}
                                        />
                                      }
                                    </td>
                                    <td>
                                      {product?.variation?.Variation_Name}
                                    </td>
                                    <td>{product?.SizeName}</td>
                                    <td>{product?.Quantity}</td>
                                    <td>₹ {product?.discountPrice}</td>
                                    <td>
                                      ₹{" "}
                                      {product?.Quantity *
                                        product?.discountPrice}
                                    </td>
                                  </tr>
                                );
                              })}
                          </table>
                        </div>
                      </div>

                      <div className="form-group mt-3">
                        <label className="col-md-2 control-label">
                          Amount Details :-
                        </label>
                        <div className="col-md-12 orderDetailsTable">
                          <table id="t01" style={{ width: "100%" }} border="1">
                            <tr>
                              <th>Total Amount</th>
                              <th>Shipping Charges</th>
                              <th>Final Amount</th>
                              {couponDetails?.couponCode && (
                                <th>Coupon Details</th>
                              )}
                              {orderDetails?.cod_advance_amt && (
                                <th>Charge in COD</th>
                              )}

                              {orderDetails?.wallet == true && (
                                <th>Wallet Amount</th>
                              )}
                              {orderDetails?.PaymentType != "Wallet" && (
                                <th>Online Paid Amount</th>
                              )}

                              {orderDetails?.PaymentType ==
                                "Cash On Delivery" && <th>Pending Amount</th>}

                              <th>Payment Status</th>
                            </tr>
                            <tr>
                              <td>
                                <b>₹ {orderDetails?.DiscountPrice}/-</b>
                              </td>
                              <td>
                                <b>₹ {orderDetails?.Shipping_Charge}/-</b>
                              </td>
                              <td>
                                <b>
                                  ₹{" "}
                                  {orderDetails?.FinalPrice +
                                    orderDetails?.CouponPrice}
                                  /-
                                </b>
                              </td>

                              {couponDetails?.couponCode && (
                                <td>
                                  <>
                                    {"#" + couponDetails?.couponCode} <br></br>₹
                                    {orderDetails?.CouponPrice}
                                  </>
                                </td>
                              )}

                              {orderDetails?.cod_advance_amt > 0 && (
                                <td>₹ {orderDetails?.cod_advance_amt}/-</td>
                              )}

                              {orderDetails?.wallet == true && (
                                <td>₹{orderDetails?.walletAmount}</td>
                              )}

                              {orderDetails?.PaymentType != "Wallet" && (
                                <th>
                                  ₹
                                  {orderDetails?.PaymentType == "Online Payment"
                                    ? orderDetails?.ActualPayment
                                    : orderDetails?.FinalAdavnceCodPrice}
                                </th>
                              )}

                              {orderDetails?.PaymentType ==
                                "Cash On Delivery" && (
                                <td>
                                  <b>
                                    ₹{" "}
                                    {orderDetails?.FinalPrice -
                                      orderDetails?.cod_advance_amt}
                                    /-
                                  </b>
                                </td>
                              )}

                              <td>
                                {orderDetails?.PaymentType ===
                                  "Cash On Delivery" && (
                                  <>
                                    <b>
                                      COD Payment Status :{" "}
                                      {orderDetails?.cod_status}
                                    </b>
                                    <br></br>
                                  </>
                                )}

                                <b>
                                  Payment Status :{" "}
                                  {orderDetails?.payment_status}
                                </b>
                              </td>
                            </tr>
                          </table>
                        </div>
                      </div>
                      <br />

                      <div className="mt-2">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-3"
                          style={{
                            color: "#5b73e8",
                            textDecoration: "underline",
                          }}
                        >
                          Payment Details :
                        </label>
                        <div className="mb-3 row">
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Payment Type :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={orderDetails?.PaymentType}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Payment Id :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={
                                orderDetails?.PaymentId !== "0"
                                  ? orderDetails?.PaymentId
                                  : null
                              }
                              className="form-control"
                              readOnly
                            />
                          </div>

                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Tracking Id :-
                          </label>
                          <div className="col-md-10 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={tracking_id}
                              className="form-control"
                              onChange={(e) => setTracking_id(e.target.value)}
                            />
                          </div>

                          <label
                            htmlFor="example-text-input"
                            className="col-md-2 col-form-label"
                          >
                            Date & time :-
                          </label>
                          <div className="col-md-5 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={new Date(
                                orderDetails?.createdAt
                              ).toLocaleDateString()}
                              className="form-control"
                              readOnly
                            />
                          </div>
                          <div className="col-md-5 mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              value={new Date(
                                orderDetails?.createdAt
                              ).toLocaleTimeString()}
                              className="form-control"
                              readOnly
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-2">
                        <label
                          htmlFor="example-text-input"
                          className="col-md-3"
                          style={{
                            color: "#5b73e8",
                            textDecoration: "underline",
                          }}
                        >
                          Order Status :
                        </label>
                        {!orderDetails?.OrderType ? (
                          <p style={{ color: "red", fontSize: "20px" }}>
                            Failed
                          </p>
                        ) : (
                          <div className="mb-3 row">
                            <label
                              htmlFor="example-text-input"
                              className="col-md-2 col-form-label"
                            >
                              Order Status :-
                            </label>
                            <div className="col-md-10 mt-1">
                              <select
                                name="o_type"
                                id="o_type"
                                style={{ width: "30%", height: "100%" }}
                                className="select2"
                                onChange={(e) => {
                                  setOrderType(e.target.value);
                                  console.log(e.target.value);
                                  console.log(orderDetails?.OrderType);
                                }}
                                required
                              >
                                {createOrderType?.map((orderType, index) => {
                                  if (orderDetails?.OrderType === orderType) {
                                    return (
                                      <option
                                        key={index}
                                        value={index + 1}
                                        selected
                                      >
                                        {orderType}
                                      </option>
                                    );
                                  } else {
                                    return (
                                      <option key={index} value={index + 1}>
                                        {orderType}
                                      </option>
                                    );
                                  }
                                })}
                              </select>
                            </div>
                            <label
                              htmlFor="example-text-input"
                              className="col-md-2 col-form-label"
                            >
                              Order Cancel Reason :-
                            </label>
                            <div className="col-md-10 mt-1">
                              <input
                                type="text"
                                name="name"
                                id="name"
                                value={orderDetails?.reason}
                                className="form-control"
                                readOnly
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="row mb-10">
                        <div className="col ms-auto">
                          <div className="d-flex flex-reverse flex-wrap gap-2">
                            <a
                              className="btn btn-danger"
                              onClick={() => navigate("/admin/showOrders")}
                            >
                              {" "}
                              <i className="fas fa-window-close"></i> Cancel{" "}
                            </a>
                            {!orderDetails?.OrderType ? (
                              <a
                                className="btn btn-success"
                                onClick={() => navigate("/admin/showOrders")}
                              >
                                <i className="fas fa-save"></i> Go to Orders{" "}
                              </a>
                            ) : (
                              <a
                                className="btn btn-success"
                                onClick={() => handleUpdateOrderType()}
                              >
                                {" "}
                                <i className="fas fa-save"></i> Save{" "}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isImageOpen}
        onRequestClose={() => setIsImageOpen(false)}
        contentLabel="Product Image"
        style={{
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.7)",
          },
          content: {
            width: "70%",
            maxWidth: "60%",
            height: "80%",
            maxHeight: "700px",
            margin: "auto",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            borderRadius: "10px",
            padding: 0,
          },
        }}
      >
        <img
          src={variationImage}
          alt="Product Image"
          style={{
            width: "auto",
            height: 600,
            objectFit: "contain",
          }}
        />
      </Modal>
    </>
  );
};

export default ShowOrderDetails;
