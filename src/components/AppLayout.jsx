import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { getAllList, getTreeList } from "@/services/layout";
import { useLocation, useNavigate } from "react-router-dom";
import Footer from "./Footer";
import { useDomainConfig } from "@/Context/DomainProvider";
import { useUser } from "@/Context/UserProvider";
import { Alert, AlertHeading } from "react-bootstrap";

function AppLayout({ children }) {
  const location = useLocation();
  const route = useNavigate();
  const { user, sport } = useUser();
  const domainConfig = useDomainConfig();
  const pathname = location.pathname;
  const [treeList, setTreeList] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState("");
  // const [allList, setAllList] = useState(null);

  const fetchTreeData = async () => {
    try {
      const response = await getTreeList();

      const t1 = Array.isArray(response?.t1) ? response.t1 : [];

      const sortedData = [...t1].sort((a, b) => a.oid - b.oid);

      setTreeList(sortedData);
    } catch (error) {
      console.error("Tree API Error =>", error);
    }
  };

  // const fetchAllListData = async () => {
  //   try {
  //     const response = await getAllList();

  //     const filteredData = Array.isArray(response)
  //       ? response.filter((item) => item?.isown)
  //       : [];

  //     console.log("getAllList", response)
  //     setAllList(filteredData);
  //   } catch (error) {
  //     console.error("All List API Error =>", error);
  //   }
  // };


  useEffect(() => {
    if (pathname !== "/login" || (pathname === "/" && domainConfig?.show_login_page)) {
      fetchTreeData();
      // fetchAllListData();
    }
  }, [pathname, domainConfig]);

  const isGuestLanding = !user && pathname === "/" && domainConfig?.show_login_page;

  useEffect(() => {
    if (!user && pathname !== "/login" && pathname !== "/" && domainConfig?.show_login_page) {
      route("/");
    }
  }, [user]);


  const isLoginPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/payment-imps") ||
    pathname.startsWith("/payment-upi") ||
    pathname.startsWith("/payment-crypto") ||
    pathname.startsWith("/payment-processing");

  const showSidebar = !isLoginPage && !isGuestLanding && sport !== false;

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileSidebarOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMobileSidebarOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileSidebarOpen]);

  return (
    <>
      {pathname !== "/404" ? (
        <>
          {!isLoginPage && (
            <Header
              guestLanding={isGuestLanding}
              mobileMenuOpen={mobileSidebarOpen}
              onMobileMenuToggle={() => setMobileSidebarOpen((open) => !open)}
            />
          )}
          <div className={`main-container ${(isLoginPage || isGuestLanding || !showSidebar) ? "m-0" : ""}`}>
            {showSidebar && (
              <>
                <button
                  type="button"
                  className={`mobile-sidebar-backdrop ${mobileSidebarOpen ? "is-open" : ""}`}
                  aria-label="Close sidebar"
                  onClick={() => setMobileSidebarOpen(false)}
                />
                <div
                  id="mobile-sidebar"
                  className={`app-sidebar ${mobileSidebarOpen ? "is-open" : ""}`}
                >
                  <div className="mobile-sidebar-header">
                    <input
                      type="text"
                      className="mobile-sidebar-search"
                      placeholder="Search here"
                      aria-label="Search sidebar menus"
                      value={sidebarSearch}
                      onChange={(event) => setSidebarSearch(event.target.value)}
                    />
                    <button
                      type="button"
                      className="mobile-sidebar-close"
                      aria-label="Close sidebar"
                      onClick={() => setMobileSidebarOpen(false)}
                    >
                      &times;
                    </button>
                  </div>
                  <Sidebar treeList={treeList} allList={[]} searchTerm={sidebarSearch} />
                </div>
              </>
            )}
            <div
              className={`center-main-container ${(isLoginPage || isGuestLanding || !showSidebar) ? "w-100 d-block p-0 m-0 full-width-layout" : ""
                }`}
            >
              {children}
            </div>
          </div>
          {!isLoginPage && <Footer />}
        </>
      ) : (
        children
      )}
    </>
  );
}

export default AppLayout;