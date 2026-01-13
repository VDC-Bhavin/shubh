const initialState = {
    page: 0,        // Current page number
    pageSize: 100,  // Number of items per page
    filterModel: undefined,  // Filter state
    sortModel: undefined,    // Sort state
  };
  
  const paginationReducer = (state = initialState, action) => {
    switch (action.type) {
      case "SET_PAGE":
        return {
          ...state,
          page: action.payload,
        };
      case "SET_PAGE_SIZE":
        return {
          ...state,
          pageSize: action.payload,
        };
      case "SET_FILTER_MODEL":
        return {
          ...state,
          filterModel: action.payload,
        };
      case "SET_SORT_MODEL":
        return {
          ...state,
          sortModel: action.payload,
        };
      default:
        return state;
    }
  };
  
  export const setPage = (page) => ({ type: "SET_PAGE", payload: page });
  export const setPageSize = (pageSize) => ({ type: "SET_PAGE_SIZE", payload: pageSize });
  export const setFilterModel = (filterModel) => ({ type: "SET_FILTER_MODEL", payload: filterModel });
  export const setSortModel = (sortModel) => ({ type: "SET_SORT_MODEL", payload: sortModel });
  
  export default paginationReducer;