import * as React from 'react';
import { styled, alpha } from '@mui/material/styles';
import Button from '@mui/material/Button';
import Menu, { MenuProps } from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import EditIcon from '@mui/icons-material/Edit';
import Divider from '@mui/material/Divider';
import DeleteIcon from '@mui/icons-material/Delete';
import MenuIcon from '@mui/icons-material/Menu';
import AutorenewIcon from '@mui/icons-material/Autorenew';

const StyledMenu = styled((props: MenuProps) => (
  <Menu
    elevation={0}
    anchorOrigin={{
      vertical: 'bottom',
      horizontal: 'right',
    }}
    transformOrigin={{
      vertical: 'top',
      horizontal: 'right',
    }}
    {...props}
  />
))(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: 6,
    marginTop: theme.spacing(1),
    minWidth: 180,
    color: 'rgb(55, 65, 81)',
    boxShadow:
      'rgb(255, 255, 255) 0px 0px 0px 0px, rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px',
    '& .MuiMenu-list': {
      padding: '4px 0',
    },
    '& .MuiMenuItem-root': {
      '& .MuiSvgIcon-root': {
        fontSize: 18,
        color: theme.palette.text.secondary,
        marginRight: theme.spacing(1.5),
      },
      '&:active': {
        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.action.selectedOpacity,
        ),
      },
    },
    ...theme.applyStyles('dark', {
      color: theme.palette.grey[300],
    }),
  },
}));

type MenuActionProps = {
    handleChangeStatus?: () => void,
    handleEdit?: () => void,
    handleDelete?: () => void,
    showCreateForm?: boolean,
}

export default function MenuAction(props: MenuActionProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      <Button
        aria-controls={open ? 'demo-customized-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        disableElevation
        onClick={handleClick}
        disabled={props.showCreateForm}
        className={`flex items-center gap-2 px-4 py-2 font-medium rounded-lg shadow-lg transform transition-all duration-200
            ${
              props.showCreateForm
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-gray-100 hover:bg-gray-300 text-white hover:shadow-xl hover:-translate-y-0.5"
            }`}
      >
        <MenuIcon className={`
            ${
              props.showCreateForm
                ? "text-gray-200"
                : "text-black"
            }`} />
      </Button>
      <StyledMenu
        MenuListProps={{
          'aria-labelledby': 'demo-customized-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        {props.handleChangeStatus &&
          <>
            <MenuItem onClick={props.handleChangeStatus} disableRipple>
                <AutorenewIcon fontSize="small" />
                <span className="text-[18px]">Change status</span>
            </MenuItem>
          </>
        }
        {props.handleEdit &&
          <>
            <MenuItem onClick={props.handleEdit} disableRipple>
                <EditIcon fontSize="small" />
                <span className="text-[18px]">Edit</span>
            </MenuItem>
            <Divider sx={{ my: 0.5 }} />
          </>
        }
        <MenuItem onClick={props.handleDelete} disableRipple>
          <DeleteIcon fontSize="small" />
          <span className="text-[18px]">Delete</span>
        </MenuItem>
      </StyledMenu>
    </div>
  );
}
