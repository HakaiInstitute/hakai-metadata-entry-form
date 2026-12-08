import React, { useContext } from "react";

import { useParams, useLocation, useHistory } from "react-router-dom";

import { styled, useTheme } from "@mui/material/styles";
import {
  ExitToApp,
  Contacts,
  ListAlt,
  AccountCircle,
  ChevronLeft,
  ChevronRight,
  RateReview,
  SupervisorAccount,
  Menu,
  AssignmentTurnedIn,
  StraightenSharp,
  DirectionsBoatSharp,
  FolderShared,
} from "@mui/icons-material";

import {
  Drawer,
  Avatar,
  AppBar,
  Toolbar,
  CssBaseline,
  Typography,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Select,
  Tooltip,
  MenuItem,
} from "@mui/material";
import * as Sentry from "@sentry/react";
import regions from "../regions";
import { auth, signInWithGoogle } from "../auth";

import { En, Fr, I18n } from "./I18n";

import { UserContext } from "../providers/UserProvider";

const drawerWidth = 240;

// Every way a person can decline the Google popup. Closing it, having the browser
// block it, or clicking Sign in twice are all their call, not something to report.
const expectedSignInErrors = new Set([
  "auth/cancelled-popup-request",
  "auth/popup-closed-by-user",
  "auth/popup-blocked",
  "auth/user-cancelled",
]);

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
});

// theme.spacing() returns a px string in v5, so the +1px has to go through calc
const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(9)} + 1px)`,
  },
});

const Root = styled("div")({
  display: "flex",
  flexGrow: 1,
});

const NavAppBar = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const LanguageSelect = styled(Select)(({ theme }) => ({
  "&:before": {
    borderColor: "white",
  },
  "&:hover:not(.Mui-disabled):before": {
    borderColor: "white",
  },
  color: "white",
  borderColor: "white",
  marginRight: theme.spacing(2),
}));

const NavDrawerStyled = styled(Drawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  ...(open
    ? { ...openedMixin(theme), "& .MuiDrawer-paper": openedMixin(theme) }
    : { ...closedMixin(theme), "& .MuiDrawer-paper": closedMixin(theme) }),
}));

const DrawerToolbar = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

const Content = styled("main")(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
}));

export default function MiniDrawer({ children }) {
  const history = useHistory();

  const theme = useTheme();

  const {
    user,
    isReviewer: userIsReviewer,
    isAdmin: userIsAdmin,
    authIsLoading,
    hasSharedRecords,
  } = useContext(UserContext);

  let { language = "en", region = "region-select" } = useParams();

  if (!["en", "fr"].includes(language)) language = "en";

  // This component may be displayed before the region is selected
  if (!Object.keys(regions).includes(region)) region = "";

  const { pathname } = useLocation();

  const pathWithoutLang = pathname
    .split("/")
    .map((e) => e)
    .slice(2)
    .join("/");

  const baseURL = `/${language}/${region}`;

  // if region not set, keep drawer closed
  const [open, setOpen] = React.useState(Boolean(region));

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const translations = {
    home: <I18n en="Home" fr="Accueil" />,
    new: <I18n en="Metadata Editor" fr="Éditeur de méta-données" />,
    contacts: <I18n en="Contacts" fr="Contacts" />,
    instruments: <I18n en="Instruments" fr="Instruments" />,
    platforms: <I18n en="Platforms" fr="Plateformes" />,
    saved: <I18n en="My Records" fr="Enregistrements" />,
    published: <I18n en="Published Records" fr="Dossiers publiés" />,
    review: <I18n en="Review submissions" fr="Examen des soumissions" />,
    admin: <I18n en="Admin" fr="Admin" />,
    signIn: <I18n en="Sign in" fr="Se Connecter" />,
    logout: <I18n en="Logout" fr="Déconnexion" />,
    sharedWithMe: <I18n en="Shared with me" fr="Partagé avec moi" />,
  };
  const topBarBackgroundColor = region
    ? regions[region].colors.primary
    : // CIOOS national "dominant colour" from branding doc
      "#52a79b";

  // add some text to indicate connected to dev d
  const usingDevDatabase =
    process.env.REACT_APP_DEV_DEPLOYMENT ||
    process.env.NODE_ENV === "development";

  return (
    <Root>
      <CssBaseline />
      <NavAppBar position="fixed" open={open}>
        <Toolbar
          style={{
            backgroundColor: topBarBackgroundColor,
            alignItems: "end",
          }}
        >
          {region && (
            <IconButton
              aria-label="open drawer"
              onClick={() => handleDrawerOpen()}
              edge="start"
              sx={{ marginRight: "36px", ...(open && { display: "none" }) }}
              size="large">
              <Menu />
            </IconButton>
          )}
          <Typography
            variant="h5"
            noWrap
            style={{
              marginLeft: "10px",
              marginBottom: "10px",
              flex: 1,
              color: "white",
            }}
          >
            <I18n>
              <En>Hakai Metadata Entry Tool</En>
              <Fr>Hakai Outil de saisie de métadonnées</Fr>
            </I18n>
          </Typography>
          <div style={{ marginLeft: "auto" }}>
            <LanguageSelect
              color="primary"
              value={language}
              onChange={(e) =>
                history.push(`/${e.target.value}/${pathWithoutLang}`)
              }
            >
              <MenuItem value="en">EN</MenuItem>
              <MenuItem value="fr">FR</MenuItem>
            </LanguageSelect>
          </div>
        </Toolbar>
      </NavAppBar>
      {region && (
        <NavDrawerStyled variant="permanent" open={open}>
          <div style={{display: "flex"}}>
          <img
              src={`${process.env.PUBLIC_URL}/cioos-${region}-${language}.png`}
              alt="CIOOS/SIOOC"
              height={45}
              style={{ verticalAlign: "bottom", marginRight: "auto", marginLeft: "auto", marginTop: "auto", marginBottom: "auto" }}
          />
          <DrawerToolbar>
            <IconButton onClick={() => handleDrawerClose()} size="large">
              {theme.direction === "rtl" ? <ChevronRight /> : <ChevronLeft />}
            </IconButton>
          </DrawerToolbar>
          </div>

          {user && (
            <ListItem key="userInfo">
              <ListItemIcon>
                <Avatar src={user.photoURL} />
              </ListItemIcon>
              <ListItemText primary={user.displayName} />
            </ListItem>
          )}
          <Divider />
          <List>
            {!user && region && (
              <Tooltip
                placement="right-start"
                title={open ? "" : translations.signIn}
              >
                <ListItem
                  disabled={authIsLoading}
                  button
                  key="Sign in"
                  onClick={async () => {
                    try {
                      await signInWithGoogle();
                      history.push(pathname);
                    } catch (error) {
                      // Rethrowing used to be the else branch, but this handler is
                      // async: a throw here reaches no error boundary - React does
                      // not catch those in event handlers - and only ever became an
                      // unhandled rejection that Sentry filed as a crash. Report the
                      // unexpected ones deliberately instead.
                      if (!expectedSignInErrors.has(error.code)) {
                        Sentry.captureException(error);
                      }
                    }
                  }}
                >
                  <ListItemIcon>
                    <AccountCircle />
                  </ListItemIcon>
                  <ListItemText primary={translations.signIn} />
                </ListItem>
              </Tooltip>
            )}
            {user && region && (
              <>
                <Tooltip
                  placement="right-start"
                  title={open ? "" : translations.saved}
                >
                  <ListItem
                    button
                    key="My Records"
                    onClick={() => history.push(`${baseURL}/submissions`)}
                  >
                    <ListItemIcon>
                      <ListAlt />
                    </ListItemIcon>
                    <ListItemText primary={translations.saved} />
                  </ListItem>
                </Tooltip>
                <Tooltip
                  placement="right-start"
                  title={open ? "" : translations.saved}
                >
                  <ListItem
                    button
                    key="Region's Published Records"
                    onClick={() => history.push(`${baseURL}/published`)}
                  >
                    <ListItemIcon>
                      <AssignmentTurnedIn />
                    </ListItemIcon>
                    <ListItemText primary={translations.published} />
                  </ListItem>
                </Tooltip>

                <Tooltip
                  placement="right-start"
                  title={open ? "" : translations.contacts}
                >
                  <ListItem
                    button
                    key="Contacts"
                    onClick={() => history.push(`${baseURL}/contacts`)}
                  >
                    <ListItemIcon disabled>
                      <Contacts />
                    </ListItemIcon>
                    <ListItemText primary={translations.contacts} />
                  </ListItem>
                </Tooltip>

                <Tooltip
                  placement="right-start"
                  title={open ? "" : translations.instruments}
                >
                  <ListItem
                    button
                    key="instruments"
                    onClick={() => history.push(`${baseURL}/instruments`)}
                  >
                    <ListItemIcon disabled>
                      <StraightenSharp />
                    </ListItemIcon>
                    <ListItemText primary={translations.instruments} />
                  </ListItem>
                </Tooltip>

                <Tooltip
                  placement="right-start"
                  title={open ? "" : translations.instruments}
                >
                  <ListItem
                    button
                    key="Platforms"
                    onClick={() => history.push(`${baseURL}/platforms`)}
                  >
                    <ListItemIcon disabled>
                      <DirectionsBoatSharp />
                    </ListItemIcon>
                    <ListItemText primary={translations.platforms} />
                  </ListItem>
                </Tooltip>

                {hasSharedRecords && (
                  <Tooltip
                    placement="right-start"
                    title={open ? "" : translations.sharedWithMe}
                  >
                    <ListItem
                      button
                      key="SharedWithMe"
                      onClick={() => history.push(`${baseURL}/shared`)}
                    >
                      <ListItemIcon>
                        <FolderShared />
                      </ListItemIcon>
                      <ListItemText primary={translations.sharedWithMe} />
                    </ListItem>
                  </Tooltip>
                )}

                {userIsReviewer && (
                  <Tooltip
                    placement="right-start"
                    title={open ? "" : translations.review}
                  >
                    <ListItem
                      button
                      key="Review"
                      onClick={() => history.push(`${baseURL}/reviewer`)}
                    >
                      <ListItemIcon>
                        <RateReview />
                      </ListItemIcon>
                      <ListItemText primary={translations.review} />
                    </ListItem>
                  </Tooltip>
                )}
                {userIsAdmin && (
                  <Tooltip
                    placement="right-start"
                    title={open ? "" : translations.admin}
                  >
                    <ListItem
                      button
                      key="Admin"
                      onClick={() => history.push(`${baseURL}/admin`)}
                    >
                      <ListItemIcon>
                        <SupervisorAccount />
                      </ListItemIcon>
                      <ListItemText primary={translations.admin} />
                    </ListItem>
                  </Tooltip>
                )}
              </>
            )}

            {user && (
              <Tooltip
                placement="right-start"
                title={open ? "" : translations.logout}
              >
                <ListItem
                  button
                  key="Logout"
                  onClick={() =>
                    auth.signOut().then(() => history.push(baseURL))
                  }
                >
                  <ListItemIcon>
                    <ExitToApp />
                  </ListItemIcon>
                  <ListItemText primary={translations.logout} />
                </ListItem>
              </Tooltip>
            )}
          </List>
          <Divider />
          {usingDevDatabase && <h5>Connected to development database</h5>}
        </NavDrawerStyled>
      )}
      <Content>
        <DrawerToolbar />
        {children}
      </Content>
    </Root>
  );
}
