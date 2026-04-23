import { useContext, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthLayout from "./views/layouts/AuthLayout";
import { useStateContext } from "./context/ContextProvider";
import DefaultLayout from "./views/layouts/DefaultLayout";
import Login from "./views/pages/Acc_Login_ForgotPass/Login";
import AdminDashboard from "./views/pages/Admin/Dashboard/AdminDashboard";
import NotFound from "./views/components/NotFound";  
 import Forgot_Password from "./views/pages/Acc_Login_ForgotPass/Forgot_Password";
import GuestLayout from "./views/layouts/GuestLayout";
 import Profile_Info from  './views/pages/Admin/Profile/Profile_Info'
 import Notes_Info from "./views/pages/Admin/Notes/Notes_Info";   
import { Try } from "@mui/icons-material";
import User_index from "./views/pages/User_Management/User_index";
import Index_Inventory from "./views/pages/Admin/Inventory/Index_Inventory";
import Index_Category from "./views/pages/Admin/Category/Index_Category";
import Index_POS from "./views/pages/Admin/POS/Index_POS";
function App() {
  const { user, token } = useStateContext();

  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<AuthLayout />}>
          <Route index element={<Navigate to="/login" />} />
          <Route path="login" element={<Login />} />
          <Route path="forgot_password" element={<Forgot_Password />} /> 
        </Route>

        
        <Route path="/guest" element={<GuestLayout />}>
          {/* <Route index element={<Navigate to="/login" />} /> */}
          {/* <Route path="login" element={<Login />} />  */}
        </Route>


        {token ? (
          <Route path='/' element={<DefaultLayout />}>
            {user.user_type === 'admin' && (
              <> 
                <Route path='/admin/profile' element={<Profile_Info />}/>   
                <Route path='/admin/notes' element={<Notes_Info />}/>   
                <Route path='/admin/dashboard' element={<AdminDashboard />}/>   
                <Route path='/admin/user-management' element={<User_index />}/>    
                <Route path='/admin/inventory' element={<Index_Inventory />}/>   
                <Route path='/admin/category' element={<Index_Category />}/>   
                <Route path='/admin/pos' element={<Index_POS />}/>       
 
              </>
            )}  
            <Route path='*' element={<NotFound />} />
          </Route>
        ) : (
          <Route path='*' element={<Navigate to='/login' />} />
        )} 
      </Routes>
    </BrowserRouter>
  );
}

export default App;
