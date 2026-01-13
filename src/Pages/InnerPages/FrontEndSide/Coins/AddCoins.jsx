import React, { useState, useEffect } from "react";
import axios from "axios";
import Select from "react-select"; // Import Select from react-select
import AlertBox from "../../../../Components/AlertComp/AlertBox";
import { useLocation, useNavigate } from "react-router-dom";

let url = process.env.REACT_APP_API_URL;

const AddCoins = () => {
  const adminToken = localStorage.getItem("token");
  const Navigate = useNavigate();
  const location = useLocation();
  const { state } = location;
  const details = state?.details || {};
  console.log("add coins details ==> ", details);
  
  const [transType, setTransType] = useState("Credit");
  const [amount, setAmount] = useState(1);
  const [userType, setUserType] = useState("0");
  const [coinsAddStatus, setCoinsAddStatus] = useState();
  const [statusMessage, setStatusMessage] = useState("");
  const [userList, setUserList] = useState([]);
  const [resellerList, setResellerList] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null); // Use null for react-select

  useEffect(() => {
    if (details && details.fromOrders) {
      setUserType(details.userType === "User" ? "3" : "4");
      setSelectedUser({ value: details.userId, label: details.userName }); 
    }
    
    async function getAllUsers() {
      try {
        const response = await axios.get(`${url}/user/get/alluser`, {
          headers: {
            Authorization: `${adminToken}`,
          },
        });
        if (response.data.type === "success") {
          const users = response.data.user.map(user => ({
            value: user._id,
            label: `${user.User_Name} - (${user.User_Mobile_No})`,
          }));
          setUserList(users);
        }
      } catch (error) {
        console.log(error);
      }
    }

    async function getAllResellers() {
      try {
        const response = await axios.get(`${url}/user/get/allreseller`, {
          headers: {
            Authorization: `${adminToken}`,
          },
        });
        if (response.data.type === "success") {
          const resellers = response.data.user.map(user => ({
            value: user._id,
            label: `${user.User_Name} - (${user.User_Mobile_No})`,
          }));
          setResellerList(resellers);
        }
      } catch (error) {
        console.log(error);
      }
    }

    getAllUsers();
    getAllResellers();
  }, [details]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log(amount, selectedUser, userType, transType);

    if (amount) {
      const formData = {
        amount: amount,
        userId: selectedUser?.value, // Get value from selectedUser object
        userType: userType,
        transType: transType,
      };

      console.log("formData ==>", formData);
      let response = await axios.post(
        `${url}/coins/history/add/byadmin`,
        formData,
        {
          headers: {
            Authorization: `${adminToken}`,
          },
        }
      );
      console.log("add coins response ==> ", response);

      try {
        if (response.data.type === "success") {
          setCoinsAddStatus(response.data.type);
          let alertBox = document.getElementById("alert-box");
          alertBox.classList.add("alert-wrapper");
          setStatusMessage(response.data.message);
          setTimeout(() => {
            Navigate("/admin/showCoinsHistory");
          }, 900);
        } else {
          setCoinsAddStatus(response.data.type);
          let alertBox = document.getElementById("alert-box");
          alertBox.classList.add("alert-wrapper");
          setStatusMessage(response.data.message);
        }
      } catch (error) {
        console.log("API Error:", error);
        setCoinsAddStatus("error");
        let alertBox = document.getElementById("alert-box");
        alertBox.classList.add("alert-wrapper");
        setStatusMessage("Coins not added!");
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setCoinsAddStatus("");
      setStatusMessage("");
      let alertBox = document?.getElementById("alert-box");
      alertBox?.classList?.remove("alert-wrapper");
    }, 1500);

    return () => clearTimeout(timer);
  }, [coinsAddStatus, statusMessage]);

  return (
    <>
      <div className="main-content dark">
        <div className="page-content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-12">
                <div className="page-title-box d-flex align-items-center justify-content-between">
                  <h4 className="mb-0">Add Coins</h4>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-12">
                <div className="card">
                  <div className="card-body">
                    <form onSubmit={handleSubmit}>
                      <div className="mb-3 row">
                        <label htmlFor="coinsCode" className="col-md-2 col-form-label">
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
                        <label htmlFor="amount" className="col-md-2 col-form-label">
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
                        <label htmlFor="userType" className="col-md-2 col-form-label">
                          User Type:
                        </label>
                        <div className="col-md-10">
                          <select
                            required
                            className="form-select"
                            id="userType"
                            value={userType}
                            onChange={(e) => {
                              setUserType(e.target.value);
                              setSelectedUser(null); // Reset selectedUser when userType changes
                            }}
                          >
                            <option value="">Please Select One</option>
                            <option value="3">User</option>
                            <option value="4">Reseller</option>
                          </select>
                          {userType === "3" && (
                            <Select
                              required
                              className="mt-3"
                              options={userList}
                              value={selectedUser}
                              onChange={setSelectedUser} // Update selectedUser directly
                              placeholder="Select User"
                            />
                          )}
                          {userType === "4" && (
                            <Select
                              required
                              className="mt-3"
                              options={resellerList}
                              value={selectedUser}
                              onChange={setSelectedUser} // Update selectedUser directly
                              placeholder="Select Reseller"
                            />
                          )}
                        </div>
                      </div>
                      <div className="row mb-10">
                        <div className="col ms-auto">
                          <div className="d-flex flex-reverse flex-wrap gap-2">
                            <a
                              className="btn btn-danger"
                              onClick={() => Navigate("/admin/showCoinsHistory")}
                            >
                              <i className="fas fa-window-close"></i> Cancel
                            </a>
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
        <AlertBox status={coinsAddStatus} statusMessage={statusMessage} />
      </div>
    </>
  );
};

export default AddCoins;
