import { useState, useReducer, useEffect } from "react";
import "./App.css";

// components imports
import ExpenseForm from "./components/ExpenseForm/ExpenseForm";
import ExpenseInfo from "./components/ExpenseInfo/ExpenseInfo";
import ExpenseList from "./components/ExpenseList/ExpenseList";

// react toasts
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// import firebase methods here
import {
  doc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebaseInit";
import { type } from "firebase/firestore/pipelines";

const reducer = (state, action) => {
  const { payload } = action;

  switch (action.type) {
    case "GET_EXPENSES":
      return {
        expenses: payload.expenses,
      };

    case "ADD_EXPENSE":
      return {
        expenses: [payload.expense, ...state.expenses],
      };

    case "REMOVE_EXPENSE":
      return {
        expenses: state.expenses.filter(
          (expense) => expense.id !== payload.id
        ),
      };

    case "UPDATE_EXPENSE": {
      const expensesDuplicate = [...state.expenses];
      expensesDuplicate[payload.expensePos] = payload.expense;

      return {
        expenses: expensesDuplicate,
      };
    }

    default:
      return state;
  }
};

function App() {
  const [state, dispatch] = useReducer(reducer, { expenses: [] });
  const [expenseToUpdate, setExpenseToUpdate] = useState(null);

  // Fetch all expenses
  const getData = async () => {
    try {
      const snapshot = await getDocs(collection(db, "expenses"));
      console.log(snapshot.docs);
      const expenses = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      console.log(expenses);
      dispatch({
        type: "GET_EXPENSES",
        payload: { expenses },
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch expenses.");
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // Add Expense
  const addExpense = async (expense) => {
    try {

      const docRef = await addDoc(collection(db, "expenses"), expense);
      dispatch({
        type: "ADD_EXPENSE",
        payload: { expense: { id: docRef.id, ...expense } }
      });
      toast.success("Expense added successfully.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to add expense.");
    }
  };

  // Delete Expense
  const deleteExpense = async (id) => {
    await deleteDoc(doc(db, "expenses", id));
    dispatch({ type: "REMOVE_EXPENSE", payload: { id } });
    toast.success("Expense deleted successfully.");
  };

  const resetExpenseToUpdate = () => {
    setExpenseToUpdate(null);
  };

  const updateExpense = async (expense) => {
    const expensePos = state.expenses
      .map((exp) => exp.id)
      .indexOf(expense.id);

    if (expensePos === -1) {
      return;
    }

    try {
      const { id, ...expenseData } = expense;

      const updateRef = doc(db, "expenses", id);
      await updateDoc(updateRef, expenseData);

      dispatch({
        type: "UPDATE_EXPENSE",
        payload: { expensePos, expense },
      });

      toast.success("Expense updated successfully.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update expense.");
    }
  };

  return (
    <>
      <ToastContainer />

      <h2 className="mainHeading">Expense Tracker</h2>

      <div className="App">
        <ExpenseForm
          addExpense={addExpense}
          expenseToUpdate={expenseToUpdate}
          updateExpense={updateExpense}
          resetExpenseToUpdate={resetExpenseToUpdate}
        />

        <div className="expenseContainer">
          <ExpenseInfo expenses={state.expenses} />

          <ExpenseList
            expenses={state.expenses}
            deleteExpense={deleteExpense}
            changeExpenseToUpdate={setExpenseToUpdate}
          />
        </div>
      </div>
    </>
  );
}

export default App;