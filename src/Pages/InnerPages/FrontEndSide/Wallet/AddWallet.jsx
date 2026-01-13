import React, { useState, useEffect } from "react";
import axios from "axios";
import AlertBox from "../../../../Components/AlertComp/AlertBox";
import { useNavigate } from "react-router-dom";
import Select from "react-select"; // Import react-select

let url = process.env.REACT_APP_API_URL;

const AddWallet = () => {
  const adminToken = localStorage.getItem("token");
  const Navigate = useNavigate();

  const [transType, setTransType] = useState("Credit");
  const [amount, setAmount] = useState(1);
  const [userType, setUserType] = useState("0");
  const [walletAddStatus, setWalletAddStatus] = useState();
  const [statusMessage, setStatusMessage] = useState("");
  const [userList, setUserList] = useState([]);
  const [resellerList, setResellerList] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    async function getAllUsers() {
      try {
        const response = await axios.get(`${url}/user/get/alluser`, {
          headers: { Authorization: `${adminToken}` },
        });
        if (response.data.type === "success") {
          setUserList(response?.data?.user || []);
        }
      } catch (error) {
        console.log(error);
      }
    }
    async function getAllResellers() {
      try {
        const response = await axios.get(`${url}/user/get/allreseller`, {
          headers: { Authorization: `${adminToken}` },
        });
        if (response.data.type === "success") {
          setResellerList(response?.data?.user);
        }
      } catch (error) {
        console.log(error);
      }
    }
    getAllUsers();
    getAllResellers();
  }, [adminToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (amount) {
      const formData = {
        amount: amount,
        userId: selectedUser,
        userType: userType,
        remarks: remarks,
        transType: transType,
      };

      try {
        let response = await axios.post(
          `${url}/wallet/history/add/byadmin`,
          formData,
          {
            headers: {
              Authorization: `${adminToken}`,
            },
          }
        );
        if (response.data.type === "success") {
          setWalletAddStatus(response.data.type);
          let alertBox = document.getElementById("alert-box");
          alertBox.classList.add("alert-wrapper");
          setStatusMessage(response.data.message);
          setTimeout(() => {
            Navigate("/admin/showWalletHistory");
          }, 900);
        } else {
          setWalletAddStatus(response.data.type);
          let alertBox = document.getElementById("alert-box");
          alertBox.classList.add("alert-wrapper");
          setStatusMessage(response.data.message);
        }
      } catch (error) {
        setWalletAddStatus("error");
        let alertBox = document.getElementById("alert-box");
        alertBox.classList.add("alert-wrapper");
        setStatusMessage("Wallet not added!");
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setWalletAddStatus("");
      setStatusMessage("");
      let alertBox = document?.getElementById("alert-box");
      alertBox?.classList?.remove("alert-wrapper");
    }, 1500);

    return () => clearTimeout(timer);
  }, [walletAddStatus, statusMessage]);

  // Format options for react-select
  const userOptions = userList.map((user) => ({
    value: user._id,
    label: `${user.User_Name} - (${user.User_Mobile_No})`,
  }));

  const resellerOptions = resellerList.map((user) => ({
    value: user._id,
    label: `${user.User_Name} - (${user.User_Mobile_No})`,
  }));

  return (
    <>
      <div className="main-content dark">
        <div className="page-content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-12">
                <div className="page-title-box d-flex align-items-center justify-content-between">
                  <h4 className="mb-0">Add Wallet</h4>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-12">
                <div className="card">
                  <div className="card-body">
                    <form onSubmit={handleSubmit}>
                      <div className="mb-3 row">
                        <label
                          htmlFor="walletCode"
                          className="col-md-2 col-form-label"
                        >
                          Type:
                        </label>
                        <div className="col-md-10">
                          <select
                            required
                            className="form-select"
                            id="userType"
                            value={transType}
                            onChange={(e) => setTransType(e.target.value)}
                          >
                            <option value="Credit">Credit</option>
                            <option value="Debit">Debit</option>
                          </select>
                        </div>
                      </div>
                      <div className="mb-3 row">
                        <label
                          htmlFor="amount"
                          className="col-md-2 col-form-label"
                        >
                          Amount:
                        </label>
                        <div className="col-md-10">
                          <input
                            min={1}
                            required
                            className="form-control"
                            type="number"
                            id="amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="mb-3 row">
                        <label
                          htmlFor="userType"
                          className="col-md-2 col-form-label"
                        >
                          User Type:
                        </label>
                        <div className="col-md-10">
                          <select
                            required
                            className="form-select"
                            id="userType"
                            value={userType}
                            onChange={(e) => setUserType(e.target.value)}
                          >
                            <option value="">Please Select One</option>
                            <option value="3">User</option>
                            <option value="4">Reseller</option>
                          </select>

                          {/* Conditionally Render User Select */}
                          {userType === "3" && (
                            <Select
                              options={userOptions}
                              value={userOptions.find(
                                (option) => option.value === selectedUser
                              )}
                              onChange={(selectedOption) =>
                                setSelectedUser(
                                  selectedOption ? selectedOption.value : ""
                                )
                              }
                              placeholder="Select User"
                              className="mt-3"
                              isClearable
                            />
                          )}

                          {/* Conditionally Render Reseller Select */}
                          {userType === "4" && (
                            <Select
                              options={resellerOptions}
                              value={resellerOptions.find(
                                (option) => option.value === selectedUser
                              )}
                              onChange={(selectedOption) =>
                                setSelectedUser(
                                  selectedOption ? selectedOption.value : ""
                                )
                              }
                              placeholder="Select Reseller"
                              className="mt-3"
                              isClearable
                            />
                          )}
                        </div>
                      </div>
                      <div className="mb-3 row">
                        <label
                          htmlFor="remarks"
                          className="col-md-2 col-form-label"
                        >
                          Remarks:
                        </label>
                        <div className="col-md-10">
                          <input
                            required
                            className="form-control"
                            type="text"
                            id="remarks"
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="row mb-10">
                        <div className="col ms-auto">
                          <div className="d-flex flex-reverse flex-wrap gap-2">
                            <button
                              className="btn btn-danger"
                              onClick={() =>
                                Navigate("/admin/showWalletHistory")
                              }
                            >
                              <i className="fas fa-window-close"></i> Cancel
                            </button>
                            <button className="btn btn-success" type="submit">
                              <i className="fas fa-save"></i> Save
                            </button>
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
        <AlertBox status={walletAddStatus} statusMessage={statusMessage} />
      </div>
    </>
  );
};

export default AddWallet;
