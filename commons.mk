define install_node_package
	echo "Installing $1 ..."
	cd $1 || exit
	npm install

endef

define _remove_file_if_exist
	if [ -f $1 ] ; then \
		echo "Remove $1"; \
		rm -f $1; \
	fi

endef

define _remove_directory_if_exist
	if [ -d $1 ] ; then \
		echo "Remove directory $1"; \
		rm -Rf $1; \
	fi

endef

define deepclean_node_package
	echo "Deep cleaning $1 ..."
	$(call _remove_file_if_exist,$1/package-lock.json)
	$(call _remove_directory_if_exist,$1/node_modules)

endef

define _clean_pxt_static_build
	echo "Clean static build" 
	$(call _remove_directory_if_exist,static)

endef

define _clean_pxt_steami
	echo "Clean pxt-steami build" 

	if [ -x "$(PXT)" ]; then
		echo "pxt found ! \n Automatic cleanning"
		if [ -d pxt-steami/built ]; then
			cd pxt-steami || exit
			pxt clean
		fi
	else
		echo "pxt not found ! \n Manual cleanning"
		$(call _remove_directory_if_exist,pxt-steami/.pxt)
		$(call _remove_directory_if_exist,pxt-steami/built)
		$(call _remove_directory_if_exist,pxt-steami/projects)
		$(call _remove_directory_if_exist,pxt-steami/libs/core/built)
		$(call _remove_directory_if_exist,pxt-steami/libs/blocksprj/built)
		$(call _remove_directory_if_exist,pxt-steami/libs/tsprj/built)
	fi

endef

define _clean
	$(call _clean_pxt_static_build)
	$(call _clean_pxt_steami)

endef

define _clean_all
	$(call _clean_pxt_static_build)
	$(call _clean_pxt_steami)

endef

NODE_PACKAGES := pxt-steami .

define _deepclean_all_node_packages
	$(foreach package,$(NODE_PACKAGES),$(call deepclean_node_package,$(package)))

endef

define _deepclean
	$(call _clean_all)
	$(call _deepclean_all_node_packages)

endef
